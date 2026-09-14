import { useMemo, useState } from "react";
import { useGetAnnualHistory } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Database, LineChart, RefreshCw } from "lucide-react";

type AnnualRow = { year: number; stocks: number; bonds: number; cash: number };
type AssetKey = "cash" | "bonds" | "stocks";

const ASSET_COLORS: Record<AssetKey, string> = {
  cash: "#f5c8a8",
  bonds: "#a888e8",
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
        return <path key={s.key} d={d} fill={s.color} className="transition-all duration-300 ease-in-out" />;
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
    <div className="grid grid-cols-[110px_1fr_48px] sm:grid-cols-[120px_1fr_56px] items-center gap-3">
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
        className="cursor-grab active:cursor-grabbing"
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
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-bold text-foreground tabular-nums">
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export default function PortfolioReturns() {
  const { data, isLoading, error, refetch, isFetching } = useGetAnnualHistory();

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

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-2">
            Portfolio Returns
          </h1>
          <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
            Analyze historical performance, best and worst case scenarios, and long-term averages for any asset mix.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="shrink-0"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
          Refresh Data
        </Button>
      </header>

      {error && (
        <div className="mb-8 p-4 rounded-lg bg-destructive/10 text-destructive text-sm font-medium border border-destructive/20">
          Failed to load historical data. Please try refreshing.
        </div>
      )}

      {(isLoading || !data) && !error && (
        <div className="py-20 flex flex-col items-center justify-center text-muted-foreground">
          <RefreshCw className="h-8 w-8 animate-spin mb-4 text-primary/50" />
          <p>Loading historical market data...</p>
        </div>
      )}

      {data && oneYearStats && (
        <div className="space-y-6">
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 print-break-inside-avoid">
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

          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm print-break-inside-avoid">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                <LineChart className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Model Your Asset Mix
              </h2>
            </div>
            
            <div className="grid gap-8 lg:grid-cols-[220px_1fr] items-center">
              <div className="flex flex-col items-center gap-4">
                <PieChart weights={weights} />
                <div className="text-sm font-medium px-3 py-1 bg-secondary rounded-full">
                  {matchedPreset ? `${matchedPreset.name} Mix` : "Custom Mix"}
                </div>
              </div>
              
              <div className="space-y-6">
                <p className="text-sm text-muted-foreground">
                  Slide to set your target allocation. Weights automatically adjust to total 100%. Returns below update instantly.
                </p>
                
                <div className="space-y-5 bg-background rounded-xl p-5 border border-border">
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
                
                <div className="no-print">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                    Quick Presets
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PRESETS.map((p) => {
                      const active = matchedPreset && matchedPreset.name === p.name;
                      return (
                        <Button
                          key={p.name}
                          size="sm"
                          variant={active ? "default" : "outline"}
                          className={`h-8 text-xs ${active ? "shadow-sm" : "bg-card hover:bg-secondary"}`}
                          onClick={() =>
                            setWeights({
                              cash: p.cash,
                              bonds: p.bonds,
                              stocks: p.stocks,
                            })
                          }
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

          <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm print-break-inside-avoid">
            <div className="flex items-center gap-2 mb-6">
              <div className="p-1.5 rounded-md bg-primary/10 text-primary">
                <Database className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Returns by Holding Period
              </h2>
            </div>
            
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="text-left bg-secondary/50 text-muted-foreground border-b border-border">
                    <th className="px-4 py-3 font-medium whitespace-nowrap">Holding Period</th>
                    <th className="px-4 py-3 font-medium text-right">Best</th>
                    <th className="px-4 py-3 font-medium text-right">Average</th>
                    <th className="px-4 py-3 font-medium text-right">Worst</th>
                    <th className="px-4 py-3 font-medium text-right whitespace-nowrap"># Periods</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((s) => (
                    <tr
                      key={s.years}
                      className="border-b border-border/60 last:border-0 hover:bg-secondary/40 transition-colors"
                    >
                      <td className="px-4 py-3.5 font-semibold text-foreground">
                        {s.years} Year{s.years > 1 ? 's' : ''}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums">
                        <span className={s.best >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}>
                          {s.best > 0 ? "+" : ""}{fmt(s.best)}%
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums font-bold text-foreground bg-primary/5">
                        {fmt(s.average)}%
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums">
                        <span className={s.worst < 0 ? "text-rose-600 dark:text-rose-400" : ""}>
                          {fmt(s.worst)}%
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums text-muted-foreground">
                        {s.sampleCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 p-4 bg-muted/50 rounded-lg text-[11px] text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground uppercase tracking-wide mr-1">Assumptions:</span>
              Best, worst and average returns are annualized total returns for
              the selected portfolio mix from January {data.startYear} to
              December {data.endYear} inclusive. Portfolios are rebalanced to
              their target allocation every twelve months. Equities are
              represented by the S&P/TSX Total Return Index, Fixed Income
              by the Canada 30-Year Total Return Government Bond Index, Cash
              by the Canada Total Returns T-Bill Index.
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
