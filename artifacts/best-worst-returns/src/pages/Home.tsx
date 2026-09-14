import { useMemo, useState } from "react";
import { useGetAnnualHistory } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Printer, RefreshCw, Database, LineChart, TrendingUp } from "lucide-react";
import GrowthChart from "@/components/GrowthChart";
import MarketDownturns from "@/components/MarketDownturns";
import IntraYearVolatility from "@/components/IntraYearVolatility";

const logoUrl = `${import.meta.env.BASE_URL}logo.jpeg`;

type AnnualRow = { year: number; stocks: number; bonds: number; cash: number };

type AssetKey = "cash" | "bonds" | "stocks";

const ASSET_COLORS: Record<AssetKey, string> = {
  cash: "#f5c8a8",
  bonds: "#b8a8e8",
  stocks: "#8ec8ee",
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
  { name: "Conservative", cash: 10, bonds: 70, stocks: 20 },
  { name: "Moderately Conservative", cash: 5, bonds: 55, stocks: 40 },
  { name: "Balanced", cash: 5, bonds: 35, stocks: 60 },
  { name: "Growth", cash: 2, bonds: 18, stocks: 80 },
  { name: "Aggressive Growth", cash: 2, bonds: 3, stocks: 95 },
];

function fmt(n: number) {
  return n.toFixed(1);
}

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
  size = 160,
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
    <div className="grid grid-cols-[120px_1fr_56px] items-center gap-3">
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

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-bold text-primary tabular-nums">
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export default function Home() {
  const { data, isLoading, error, refetch, isFetching } =
    useGetAnnualHistory();

  const [weights, setWeights] = useState<Record<AssetKey, number>>({
    cash: 5,
    bonds: 35,
    stocks: 60,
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

  const oneYearStats = stats[0];
  const lastRefresh = data?.generatedAt
    ? new Date(data.generatedAt).toLocaleString("en-CA", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        month: "short",
        day: "numeric",
      })
    : "";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 sm:py-8 print:py-2 print:px-4 print:max-w-none">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6 sm:mb-8 print-break-inside-avoid">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <img
              src={logoUrl}
              alt="Modern Cents"
              className="h-12 w-12 sm:h-16 sm:w-16 rounded-xl object-cover shadow-sm shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-baseline gap-x-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#7ab8e0] via-[#a888e8] to-[#f5a888] bg-clip-text text-transparent leading-tight">
                  Modern Cents
                </h1>
                <span className="hidden sm:inline text-2xl text-muted-foreground/60 leading-tight">
                  |
                </span>
                <h2 className="text-lg sm:text-2xl font-semibold text-foreground leading-tight">
                  Market Returns &amp; Investor Perspective
                </h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Explore portfolio returns, long-term growth, market downturns,
                recoveries, and the volatility investors experience along the
                way.
              </p>
              {data && (
                <div className="mt-2 flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-muted-foreground">
                    Data Sources:
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-md bg-secondary text-foreground border border-border">
                    Canadian Capital Market History
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-md bg-secondary text-foreground border border-border">
                    Yahoo Finance
                  </span>
                </div>
              )}
              {data && lastRefresh && (
                <div className="mt-1 text-xs text-muted-foreground">
                  Data through December {data.endYear} · Live prices last
                  checked {lastRefresh}
                </div>
              )}
            </div>
          </div>
          <div className="no-print flex gap-2 shrink-0">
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
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              data-testid="button-print"
            >
              <Printer className="h-4 w-4" />
            </Button>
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

        {data && oneYearStats && (
          <>
            {/* Stat cards */}
            <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 print-break-inside-avoid">
              <StatCard
                label="Years of History"
                value={String(data.endYear - data.startYear + 1)}
                sub={`${data.startYear} – ${data.endYear}`}
              />
              <StatCard
                label="Best 1-Year Return"
                value={`${fmt(oneYearStats.best)}%`}
                sub="for current asset mix"
              />
              <StatCard
                label="Worst 1-Year Return"
                value={`${fmt(oneYearStats.worst)}%`}
                sub="for current asset mix"
              />
              <StatCard
                label="Long-Run Average"
                value={`${fmt(oneYearStats.average)}%`}
                sub="annualized, 1-year periods"
              />
            </section>

            {/* Allocation panel */}
            <section className="rounded-xl border border-border bg-card p-6 print-break-inside-avoid">
              <div className="flex items-center gap-2 mb-4">
                <LineChart className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  Choose Your Asset Mix
                </h3>
              </div>
              <div className="grid gap-6 md:grid-cols-[200px_1fr] items-center">
                <div className="flex flex-col items-center gap-2">
                  <PieChart weights={weights} />
                  <div className="text-xs font-medium text-muted-foreground">
                    {matchedPreset
                      ? `${matchedPreset.name} mix`
                      : "Custom mix"}
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="text-xs text-muted-foreground">
                    Slide to set your target allocation. Weights always total
                    100%.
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
            <section className="mt-6 rounded-xl border border-border bg-card p-6 print-break-inside-avoid">
              <div className="flex items-center gap-2 mb-4">
                <Database className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  Returns by Holding Period
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="text-left text-muted-foreground border-b border-border">
                      <th className="px-3 py-2.5 font-medium">
                        Holding Period
                      </th>
                      <th className="px-3 py-2.5 font-medium text-right">
                        Best
                      </th>
                      <th className="px-3 py-2.5 font-medium text-right">
                        Average
                      </th>
                      <th className="px-3 py-2.5 font-medium text-right">
                        Worst
                      </th>
                      <th className="px-3 py-2.5 font-medium text-right">
                        # Periods
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((s) => (
                      <tr
                        key={s.years}
                        className="border-b border-border/60 last:border-0 hover:bg-secondary/40 transition-colors"
                        data-testid={`row-${s.years}y`}
                      >
                        <td className="px-3 py-3 font-semibold text-foreground">
                          {s.years} Year
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          {fmt(s.best)}%
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums font-semibold text-primary">
                          {fmt(s.average)}%
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          {fmt(s.worst)}%
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-muted-foreground">
                          {s.sampleCount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mt-5 text-[11px] text-muted-foreground leading-snug">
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

            {/* Growth chart */}
            <section className="mt-6 rounded-xl border border-border bg-card p-4 sm:p-6 print-break-inside-avoid">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">
                  Long-Term Growth of the Five Profiles
                </h3>
              </div>
              <GrowthChart rows={rows} presets={PRESETS} />
            </section>

            <MarketDownturns />

            <IntraYearVolatility />
          </>
        )}

        {/* Footer */}
        <footer className="mt-10 pt-6 border-t border-border print-break-inside-avoid">
          <div className="text-sm">
            <div className="font-semibold text-foreground">Modern Cents</div>
            <div className="text-muted-foreground">info@moderncents.ca</div>
          </div>
          <div className="mt-4 text-[11px] text-muted-foreground leading-snug">
            <div className="font-medium text-foreground/80 mb-1">
              Data sources
            </div>
            <ul className="space-y-0.5 list-disc pl-4">
              <li>
                <span className="font-medium">Stocks:</span> S&amp;P/TSX
                Composite Total Return Index (1951–2024); XIC.TO — iShares
                S&amp;P/TSX Capped Composite Index ETF via Yahoo Finance for
                later years.
              </li>
              <li>
                <span className="font-medium">Bonds:</span> FTSE Canada Long
                Term Government Bond Index (1951–2024); XLB.TO — iShares Core
                Canadian Long Term Bond Index ETF via Yahoo Finance for later
                years.
              </li>
              <li>
                <span className="font-medium">Cash:</span> Government of Canada
                91-day Treasury Bills (1951–2024); CBIL.TO — Global X 0–3 Month
                T-Bill ETF via Yahoo Finance for later years.
              </li>
            </ul>
            <p className="mt-1">
              Historical figures compiled from widely published Canadian
              capital market history (Andex chart, Canadian Institute of
              Actuaries economic statistics, RBC GAM long-term return data).
              ETF returns are total returns computed from adjusted closing
              prices.
            </p>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground leading-snug">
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
            . © Copyright {new Date().getFullYear()} Modern Cents. All Rights
            Reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
