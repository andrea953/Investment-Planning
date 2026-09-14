import {
  Bar,
  Brush,
  CartesianGrid,
  Cell,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, ExternalLink } from "lucide-react";

type VolatilityPoint = {
  year: number;
  annualReturn: number;
  intraYearDecline: number;
};

const VOLATILITY_DATA: VolatilityPoint[] = [
  { year: 1986, annualReturn: 27, intraYearDecline: -8 },
  { year: 1987, annualReturn: -2, intraYearDecline: -27 },
  { year: 1988, annualReturn: 24, intraYearDecline: -6 },
  { year: 1989, annualReturn: 22, intraYearDecline: -5 },
  { year: 1990, annualReturn: -23, intraYearDecline: -29 },
  { year: 1991, annualReturn: 14, intraYearDecline: -9 },
  { year: 1992, annualReturn: -3, intraYearDecline: -12 },
  { year: 1993, annualReturn: 19, intraYearDecline: -6 },
  { year: 1994, annualReturn: -2, intraYearDecline: -10 },
  { year: 1995, annualReturn: 17, intraYearDecline: -4 },
  { year: 1996, annualReturn: 15, intraYearDecline: -7 },
  { year: 1997, annualReturn: 21, intraYearDecline: -10 },
  { year: 1998, annualReturn: 19, intraYearDecline: -24 },
  { year: 1999, annualReturn: 26, intraYearDecline: -10 },
  { year: 2000, annualReturn: -11, intraYearDecline: -16 },
  { year: 2001, annualReturn: -16, intraYearDecline: -31 },
  { year: 2002, annualReturn: -25, intraYearDecline: -34 },
  { year: 2003, annualReturn: 23, intraYearDecline: -15 },
  { year: 2004, annualReturn: 9, intraYearDecline: -7 },
  { year: 2005, annualReturn: 14, intraYearDecline: -6 },
  { year: 2006, annualReturn: 14, intraYearDecline: -11 },
  { year: 2007, annualReturn: 3, intraYearDecline: -10 },
  { year: 2008, annualReturn: -40, intraYearDecline: -48 },
  { year: 2009, annualReturn: 23, intraYearDecline: -25 },
  { year: 2010, annualReturn: 8, intraYearDecline: -15 },
  { year: 2011, annualReturn: -8, intraYearDecline: -21 },
  { year: 2012, annualReturn: 13, intraYearDecline: -12 },
  { year: 2013, annualReturn: 26, intraYearDecline: -8 },
  { year: 2014, annualReturn: 8, intraYearDecline: -8 },
  { year: 2015, annualReturn: 0, intraYearDecline: -14 },
  { year: 2016, annualReturn: 7, intraYearDecline: -13 },
  { year: 2017, annualReturn: 16, intraYearDecline: -2 },
  { year: 2018, annualReturn: -9, intraYearDecline: -18 },
  { year: 2019, annualReturn: 25, intraYearDecline: -6 },
  { year: 2020, annualReturn: 12, intraYearDecline: -33 },
  { year: 2021, annualReturn: 22, intraYearDecline: -5 },
  { year: 2022, annualReturn: -17, intraYearDecline: -23 },
  { year: 2023, annualReturn: 21, intraYearDecline: -10 },
  { year: 2024, annualReturn: 19, intraYearDecline: -9 },
  { year: 2025, annualReturn: 17, intraYearDecline: -17 },
];

function VolatilityTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: VolatilityPoint }>;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
      <div className="text-sm font-semibold text-foreground">{point.year}</div>
      <div className="mt-1.5 flex items-center justify-between gap-6 text-xs">
        <span className="text-muted-foreground">Calendar-year return</span>
        <span className="font-semibold tabular-nums text-[#3aa88e]">
          {point.annualReturn > 0 ? "+" : ""}
          {point.annualReturn}%
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between gap-6 text-xs">
        <span className="text-muted-foreground">Largest intra-year decline</span>
        <span className="font-semibold tabular-nums text-destructive">
          {point.intraYearDecline}%
        </span>
      </div>
    </div>
  );
}

export default function IntraYearVolatility() {
  return (
    <section className="mt-6 rounded-xl border border-border bg-card p-4 sm:p-6 print-break-inside-avoid">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">
              Intra-Year Volatility vs. Annual Returns
            </h3>
          </div>
          <p className="mt-1 max-w-3xl text-xs text-muted-foreground">
            A calendar year can finish with a gain even after a sharp decline
            along the way. Bars show the full-year MSCI World return; red dots
            show the largest peak-to-trough fall within that same year.
          </p>
        </div>
        <a
          href="https://www.personalinvesting.jpmorgan.com/guides/investing-principles/risk-and-reward"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          View J.P. Morgan source
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-secondary/40 p-4">
          <div className="text-xs text-muted-foreground">
            Average intra-year decline
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-destructive">
            -14.6%
          </div>
        </div>
        <div className="rounded-lg border border-border bg-secondary/40 p-4">
          <div className="text-xs text-muted-foreground">
            Median intra-year decline
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-foreground">
            -10.5%
          </div>
        </div>
        <div className="rounded-lg border border-border bg-secondary/40 p-4">
          <div className="text-xs text-muted-foreground">
            Years that still finished positive
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[#3aa88e]">
            29 of 40
          </div>
        </div>
      </div>

      <div className="mt-5 h-[360px] w-full sm:h-[430px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={VOLATILITY_DATA}
            margin={{ top: 12, right: 12, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.35} />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              domain={[-60, 40]}
              tickFormatter={(value: number) => `${value}%`}
              tick={{ fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={42}
            />
            <ReferenceLine y={0} stroke="hsl(var(--foreground))" opacity={0.35} />
            <Tooltip content={<VolatilityTooltip />} />
            <Bar
              dataKey="annualReturn"
              name="Calendar-year return"
              radius={[2, 2, 0, 0]}
              maxBarSize={18}
            >
              {VOLATILITY_DATA.map((point) => (
                <Cell
                  key={point.year}
                  fill={point.annualReturn >= 0 ? "#66c2ad" : "#9bcfc3"}
                />
              ))}
            </Bar>
            <Scatter
              dataKey="intraYearDecline"
              name="Largest intra-year decline"
              fill="#ef4f64"
              line={false}
            />
            <Brush
              dataKey="year"
              height={26}
              stroke="#8a6ae8"
              fill="#f1eefc"
              travellerWidth={8}
              startIndex={0}
              endIndex={VOLATILITY_DATA.length - 1}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#66c2ad]" />
          Calendar-year return
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ef4f64]" />
          Largest intra-year decline
        </span>
        <span>Drag the handles below the chart to zoom into a period.</span>
      </div>

      <p className="mt-4 text-[11px] leading-snug text-muted-foreground">
        Source: LSEG Datastream, MSCI and J.P. Morgan Asset Management, Guide to
        the Markets — UK; data as of December 31, 2025. Returns shown are MSCI
        World price returns in local currency. This global-equity series is
        separate from the Canadian S&amp;P/TSX total-return data used elsewhere
        on this page. Past performance is not a reliable indicator of current
        or future results.
      </p>
    </section>
  );
}