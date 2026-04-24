import { useMemo, useState } from "react";
import { useGetAnnualHistory } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Printer, RefreshCw } from "lucide-react";

const logoUrl = `${import.meta.env.BASE_URL}logo.jpeg`;

type AnnualRow = { year: number; stocks: number; bonds: number; cash: number };

type AssetKey = "cash" | "bonds" | "stocks";

const ASSET_COLORS: Record<AssetKey, string> = {
  cash: "#f5c8a8", // peach
  bonds: "#b8a8e8", // lavender
  stocks: "#8ec8ee", // sky blue
};

const ASSET_LABELS: Record<AssetKey, string> = {
  cash: "Cash",
  bonds: "Fixed Income",
  stocks: "Equities",
};

const HOLDING_PERIODS = [1, 3, 5, 10, 15, 20, 25, 30] as const;

const PRESETS: Array<{
  name: string;
  cash: number;
  bonds: number;
  stocks: number;
}> = [
  { name: "Conservative", cash: 80, bonds: 20, stocks: 0 },
  { name: "Moderate", cash: 25, bonds: 45, stocks: 30 },
  { name: "Balanced", cash: 15, bonds: 35, stocks: 50 },
  { name: "Growth", cash: 10, bonds: 20, stocks: 70 },
  { name: "Aggressive", cash: 5, bonds: 5, stocks: 90 },
];

function fmt(n: number) {
  return n.toFixed(1);
}

/**
 * When the user moves a slider, hold it at the new value and rebalance the
 * other two so all three sum to 100. Distribute proportionally to the existing
 * weights of the other two; if both are zero, split evenly.
 */
function rebalance(
  changed: AssetKey,
  newValue: number,
  current: Record<AssetKey, number>,
): Record<AssetKey, number> {
  const v = Math.max(0, Math.min(100, Math.round(newValue)));
  const others = (["cash", "bonds", "stocks"] as AssetKey[]).filter(
    (k) => k !== changed,
  );
  const remaining = 100 - v;
  const sumOthers = current[others[0]!] + current[others[1]!];
  let a: number;
  let b: number;
  if (sumOthers === 0) {
    a = Math.round(remaining / 2);
    b = remaining - a;
  } else {
    a = Math.round((current[others[0]!] / sumOthers) * remaining);
    b = remaining - a;
  }
  return {
    ...current,
    [changed]: v,
    [others[0]!]: a,
    [others[1]!]: b,
  } as Record<AssetKey, number>;
}

function PieChart({
  weights,
  size = 180,
}: {
  weights: Record<AssetKey, number>;
  size?: number;
}) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 2;
  const order: AssetKey[] = ["cash", "bonds", "stocks"];
  const slices = order
    .map((k) => ({ key: k, value: weights[k] / 100, color: ASSET_COLORS[k] }))
    .filter((s) => s.value > 0);

  if (slices.length === 0) return null;
  if (slices.length === 1) {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill={slices[0]!.color} />
      </svg>
    );
  }

  let acc = -Math.PI / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map((s) => {
        const angle = s.value * Math.PI * 2;
        const x1 = cx + r * Math.cos(acc);
        const y1 = cy + r * Math.sin(acc);
        const x2 = cx + r * Math.cos(acc + angle);
        const y2 = cy + r * Math.sin(acc + angle);
        const large = angle > Math.PI ? 1 : 0;
        const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
        acc += angle;
        return <path key={s.key} d={d} fill={s.color} />;
      })}
    </svg>
  );
}

function rollingStats(
  rows: AnnualRow[],
  years: number,
  weights: Record<AssetKey, number>,
): { best: number; average: number; worst: number; sampleCount: number } {
  const wCash = weights.cash / 100;
  const wBonds = weights.bonds / 100;
  const wStocks = weights.stocks / 100;
  const series: number[] = [];
  for (let start = 0; start + years <= rows.length; start++) {
    let growth = 1;
    for (let i = start; i < start + years; i++) {
      const r =
        wCash * rows[i]!.cash +
        wBonds * rows[i]!.bonds +
        wStocks * rows[i]!.stocks;
      growth *= 1 + r / 100;
    }
    if (growth > 0) {
      series.push((Math.pow(growth, 1 / years) - 1) * 100);
    }
  }
  if (series.length === 0)
    return { best: 0, average: 0, worst: 0, sampleCount: 0 };
  const best = Math.max(...series);
  const worst = Math.min(...series);
  const average = series.reduce((s, x) => s + x, 0) / series.length;
  return { best, average, worst, sampleCount: series.length };
}

function SliderRow({
  assetKey,
  value,
  onChange,
}: {
  assetKey: AssetKey;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="grid grid-cols-[110px_1fr_56px] items-center gap-3">
      <div className="flex items-center gap-2">
        <span
          className="inline-block h-3 w-3 rounded-sm shrink-0"
          style={{ backgroundColor: ASSET_COLORS[assetKey] }}
        />
        <span className="text-sm font-medium text-foreground">
          {ASSET_LABELS[assetKey]}
        </span>
      </div>
      <Slider
        value={[value]}
        min={0}
        max={100}
        step={1}
        onValueChange={(v) => onChange(v[0] ?? 0)}
        data-testid={`slider-${assetKey}`}
      />
      <div className="text-sm font-semibold text-primary tabular-nums text-right">
        {value}%
      </div>
    </div>
  );
}

export default function Home() {
  const { data, isLoading, error, refetch, isFetching } = useGetAnnualHistory({
    query: { staleTime: 1000 * 60 * 60 },
  });

  const [weights, setWeights] = useState<Record<AssetKey, number>>({
    cash: 15,
    bonds: 35,
    stocks: 50,
  });

  const onSlide = (key: AssetKey) => (v: number) => {
    setWeights((curr) => rebalance(key, v, curr));
  };

  const rows = (data?.rows ?? []) as AnnualRow[];

  const stats = useMemo(() => {
    return HOLDING_PERIODS.map((years) => ({
      years,
      ...rollingStats(rows, years, weights),
    }));
  }, [rows, weights]);

  const matchedPreset = useMemo(() => {
    return PRESETS.find(
      (p) =>
        p.cash === weights.cash &&
        p.bonds === weights.bonds &&
        p.stocks === weights.stocks,
    );
  }, [weights]);

  const subtitle = data
    ? `Investment Holding Periods from January ${data.startYear} – December ${data.endYear}`
    : "";

  return (
    <div className="min-h-screen text-foreground bg-gradient-to-br from-[#e9eefc] via-[#f1ecfb] to-[#fdebde]">
      <div className="mx-auto max-w-[920px] px-6 py-8 print:py-2 print:px-4 print:max-w-none">
        {/* Toolbar */}
        <div className="no-print flex justify-end gap-2 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            data-testid="button-refresh"
          >
            <RefreshCw
              className={`h-4 w-4 mr-1 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => window.print()}
            data-testid="button-print"
          >
            <Printer className="h-4 w-4 mr-1" />
            Print
          </Button>
        </div>

        {/* Header */}
        <header className="flex items-center gap-4 mb-6 print-break-inside-avoid">
          <img
            src={logoUrl}
            alt="Modern Cents"
            className="h-12 w-12 rounded-md object-cover shrink-0"
          />
          <div>
            <h1 className="text-3xl font-semibold tracking-tight leading-tight text-primary">
              Best, Worst and Average Returns
            </h1>
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          </div>
        </header>

        {error && (
          <div className="my-8 p-4 rounded-md bg-destructive/10 text-destructive text-sm">
            Failed to load data. Please try refreshing.
          </div>
        )}

        {(isLoading || !data) && !error && (
          <div className="my-16 text-center text-muted-foreground">
            Loading market history…
          </div>
        )}

        {data && (
          <>
            {/* Allocation panel */}
            <section className="rounded-lg border border-border bg-card p-5 print-break-inside-avoid">
              <div className="grid gap-6 md:grid-cols-[200px_1fr] items-center">
                <div className="flex flex-col items-center gap-2">
                  <PieChart weights={weights} />
                  <div className="text-xs text-muted-foreground">
                    {matchedPreset
                      ? `${matchedPreset.name} mix`
                      : "Custom mix"}
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm font-semibold text-foreground mb-1">
                      Choose your asset mix
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Slide to set your target allocation. Weights always total
                      100%.
                    </div>
                  </div>
                  <div className="space-y-3">
                    <SliderRow
                      assetKey="cash"
                      value={weights.cash}
                      onChange={onSlide("cash")}
                    />
                    <SliderRow
                      assetKey="bonds"
                      value={weights.bonds}
                      onChange={onSlide("bonds")}
                    />
                    <SliderRow
                      assetKey="stocks"
                      value={weights.stocks}
                      onChange={onSlide("stocks")}
                    />
                  </div>
                  <div className="no-print pt-1">
                    <div className="text-xs text-muted-foreground mb-1.5">
                      Quick presets
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESETS.map((p) => {
                        const active =
                          matchedPreset && matchedPreset.name === p.name;
                        return (
                          <Button
                            key={p.name}
                            size="sm"
                            variant={active ? "default" : "outline"}
                            className="h-7 text-xs"
                            onClick={() =>
                              setWeights({
                                cash: p.cash,
                                bonds: p.bonds,
                                stocks: p.stocks,
                              })
                            }
                            data-testid={`preset-${p.name.toLowerCase()}`}
                          >
                            {p.name}
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Results table */}
            <section className="mt-6 print-break-inside-avoid">
              <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-secondary/60">
                      <th className="text-left px-4 py-3 font-semibold text-foreground">
                        Holding Period
                      </th>
                      <th className="text-right px-4 py-3 font-semibold text-foreground">
                        Best
                      </th>
                      <th className="text-right px-4 py-3 font-semibold text-primary">
                        Average
                      </th>
                      <th className="text-right px-4 py-3 font-semibold text-foreground">
                        Worst
                      </th>
                      <th className="text-right px-4 py-3 font-semibold text-muted-foreground">
                        # Periods
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((s, i) => (
                      <tr
                        key={s.years}
                        className={
                          i % 2 === 0 ? "bg-transparent" : "bg-secondary/40"
                        }
                        data-testid={`row-${s.years}y`}
                      >
                        <td className="px-4 py-2.5 font-semibold text-foreground">
                          {s.years} Year
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {fmt(s.best)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-primary">
                          {fmt(s.average)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {fmt(s.worst)}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">
                          {s.sampleCount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-4 text-[10.5px] text-muted-foreground leading-snug">
                <span className="font-semibold text-foreground">
                  ASSUMPTIONS:
                </span>{" "}
                Best, worst and average returns are annualized total returns for
                the selected portfolio mix from January {data.startYear} to
                December {data.endYear} inclusive. Portfolios are rebalanced to
                their target allocation every twelve months. Equities are
                represented by the S&amp;P/TSX Total Return Index, Fixed Income
                by the Canada 30-Year Total Return Government Bond Index, Cash
                by the Canada Total Returns T-Bill Index.
              </p>
            </section>
          </>
        )}

        {/* Footer */}
        <footer className="mt-10 pt-6 border-t border-border print-break-inside-avoid">
          <div className="text-sm">
            <div className="font-semibold text-foreground">Modern Cents</div>
            <div className="text-muted-foreground">info@moderncents.ca</div>
          </div>
          <p className="mt-4 text-[10.5px] text-muted-foreground leading-snug">
            This is a general guide only and is not intended to replace
            professional financial and tax advice in any form. Please consult a
            professional financial advisor on how it relates to your situation.
            The information provided here is accurate as of the date of
            publication,{" "}
            {data
              ? new Date(data.generatedAt).toLocaleDateString("en-CA", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })
              : ""}
            . Infographic designed by Modern Cents © Copyright{" "}
            {new Date().getFullYear()}. All Rights Reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
