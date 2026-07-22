import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Brush,
  ReferenceArea,
} from "recharts";
import { Button } from "@/components/ui/button";

type AnnualRow = { year: number; stocks: number; bonds: number; cash: number };

type Preset = {
  name: string;
  cash: number;
  bonds: number;
  stocks: number;
};

const LINE_COLORS: Record<string, string> = {
  Conservative: "#f5a86a",
  "Moderately Conservative": "#e88ab8",
  Balanced: "#8a6ae8",
  Growth: "#5a9ae0",
  "Aggressive Growth": "#3ab8a0",
};

type MarketEvent = {
  from: number;
  to: number;
  title: string;
  blurb: string;
};

const MARKET_EVENTS: MarketEvent[] = [
  {
    from: 1973,
    to: 1974,
    title: "Oil Crisis & Stagflation",
    blurb:
      "OPEC oil embargo quadrupled oil prices; stocks fell ~45% amid soaring inflation.",
  },
  {
    from: 1981,
    to: 1982,
    title: "Volcker Rate Shock",
    blurb:
      "Interest rates hit ~20% to crush inflation, triggering a deep recession.",
  },
  {
    from: 1987,
    to: 1987,
    title: "Black Monday",
    blurb:
      "Markets dropped over 20% in a single day (Oct 19, 1987) — the largest one-day crash ever.",
  },
  {
    from: 2000,
    to: 2002,
    title: "Dot-Com Bust",
    blurb:
      "The tech bubble burst; equity markets fell ~40-50% over three straight losing years.",
  },
  {
    from: 2008,
    to: 2009,
    title: "Global Financial Crisis",
    blurb:
      "US housing collapse and bank failures; global stocks fell ~50% before a sharp recovery.",
  },
  {
    from: 2020,
    to: 2020,
    title: "COVID-19 Pandemic",
    blurb:
      "Fastest 30%+ crash in history in March 2020 — followed by one of the fastest recoveries.",
  },
  {
    from: 2022,
    to: 2022,
    title: "Inflation & Rate Hikes",
    blurb:
      "Central banks raised rates rapidly; both stocks and bonds fell together — a rare double decline.",
  },
];

function fmtDollars(v: number): string {
  if (v >= 1_000_000)
    return `$${(v / 1_000_000).toLocaleString("en-CA", { maximumFractionDigits: 1 })}M`;
  if (v >= 1_000)
    return `$${(v / 1_000).toLocaleString("en-CA", { maximumFractionDigits: 0 })}K`;
  return `$${v.toLocaleString("en-CA", { maximumFractionDigits: 0 })}`;
}

function eventForYear(year: number): MarketEvent | undefined {
  return MARKET_EVENTS.find((e) => year >= e.from && year <= e.to);
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: number;
}) {
  if (!active || !payload || payload.length === 0 || label == null) return null;
  const evt = eventForYear(label);
  const sorted = [...payload].sort((a, b) => b.value - a.value);
  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-md max-w-[280px]">
      <div className="text-sm font-semibold text-foreground">{label}</div>
      {evt && (
        <div className="mt-1.5 mb-1 rounded-md bg-destructive/10 px-2 py-1.5">
          <div className="text-xs font-semibold text-destructive">
            {evt.title}
          </div>
          <div className="text-[11px] text-muted-foreground leading-snug mt-0.5">
            {evt.blurb}
          </div>
        </div>
      )}
      <div className="mt-1 space-y-0.5">
        {sorted.map((p) => (
          <div
            key={p.name}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: p.color }}
              />
              {p.name}
            </span>
            <span className="font-semibold tabular-nums text-foreground">
              {fmtDollars(p.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function GrowthChart({
  rows,
  presets,
}: {
  rows: AnnualRow[];
  presets: Preset[];
}) {
  const [logScale, setLogScale] = useState(true);

  const chartData = useMemo(() => {
    if (rows.length === 0) return [];
    const sorted = [...rows].sort((a, b) => a.year - b.year);
    const values: Record<string, number> = {};
    for (const p of presets) values[p.name] = 100;
    const startYear = sorted[0]!.year - 1;
    const data: Array<Record<string, number>> = [
      { year: startYear, ...values },
    ];
    for (const row of sorted) {
      for (const p of presets) {
        const r =
          (p.cash / 100) * row.cash +
          (p.bonds / 100) * row.bonds +
          (p.stocks / 100) * row.stocks;
        values[p.name] = values[p.name]! * (1 + r / 100);
      }
      data.push({ year: row.year, ...values });
    }
    return data;
  }, [rows, presets]);

  const endValues = useMemo(() => {
    if (chartData.length === 0) return [];
    const last = chartData[chartData.length - 1]!;
    return presets
      .map((p) => ({ name: p.name, value: last[p.name] ?? 0 }))
      .sort((a, b) => b.value - a.value);
  }, [chartData, presets]);

  if (chartData.length === 0) return null;

  const startYear = chartData[0]!.year;
  const endYear = chartData[chartData.length - 1]!.year;

  return (
    <div>
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <p className="text-xs text-muted-foreground max-w-[560px]">
          Growth of $100 invested in {startYear} for each profile, rebalanced
          annually. Shaded bands mark major market events — hover the chart
          during those years to see what happened. Drag the handles below the
          chart to zoom into any downturn, then widen them again to see it in
          context.
        </p>
        <div className="no-print flex gap-1.5">
          <Button
            size="sm"
            variant={logScale ? "default" : "outline"}
            className="h-7 text-xs"
            onClick={() => setLogScale(true)}
            data-testid="button-log-scale"
          >
            Log scale
          </Button>
          <Button
            size="sm"
            variant={!logScale ? "default" : "outline"}
            className="h-7 text-xs"
            onClick={() => setLogScale(false)}
            data-testid="button-linear-scale"
          >
            Linear
          </Button>
        </div>
      </div>

      <div className="h-[420px] sm:h-[480px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 8, right: 12, bottom: 0, left: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(230 25% 92%)"
              vertical={false}
            />
            <XAxis
              dataKey="year"
              type="number"
              domain={["dataMin", "dataMax"]}
              tickCount={10}
              tick={{ fontSize: 11, fill: "hsl(230 12% 50%)" }}
              tickLine={false}
              axisLine={{ stroke: "hsl(230 25% 88%)" }}
            />
            <YAxis
              scale={logScale ? "log" : "linear"}
              domain={logScale ? ["auto", "auto"] : [0, "auto"]}
              tickFormatter={fmtDollars}
              tick={{ fontSize: 11, fill: "hsl(230 12% 50%)" }}
              tickLine={false}
              axisLine={false}
              width={64}
            />
            {MARKET_EVENTS.map((e) => (
              <ReferenceArea
                key={e.title}
                x1={e.from - 0.5}
                x2={e.to + 0.5}
                fill="hsl(0 70% 55%)"
                fillOpacity={0.07}
                stroke="hsl(0 70% 55%)"
                strokeOpacity={0.18}
              />
            ))}
            <Tooltip content={<ChartTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, paddingTop: 4 }}
              iconType="plainline"
            />
            {presets.map((p) => (
              <Line
                key={p.name}
                type="monotone"
                dataKey={p.name}
                stroke={LINE_COLORS[p.name] ?? "#888"}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                isAnimationActive={false}
              />
            ))}
            <Brush
              dataKey="year"
              height={28}
              travellerWidth={10}
              stroke="hsl(252 60% 70%)"
              fill="hsl(230 40% 97%)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {endValues.map((e) => (
          <div
            key={e.name}
            className="rounded-lg border border-border bg-secondary/40 px-3 py-2.5"
            data-testid={`end-value-${e.name.toLowerCase().replace(/\s+/g, "-")}`}
          >
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span
                className="inline-block h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: LINE_COLORS[e.name] ?? "#888" }}
              />
              {e.name}
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-foreground">
              {fmtDollars(e.value)}
            </div>
            <div className="text-[10px] text-muted-foreground">
              value in {endYear} of $100 invested in {startYear}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
