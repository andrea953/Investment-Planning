import { useMemo } from "react";
import { useGetHoldingPeriodReturns } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Printer, RefreshCw } from "lucide-react";
const logoUrl = `${import.meta.env.BASE_URL}logo.jpeg`;

type Cell = {
  portfolioKey: string;
  best: number;
  average: number;
  worst: number;
  sampleCount: number;
};

type Row = { years: number; cells: Cell[] };

type Portfolio = {
  key: string;
  name: string;
  cashWeight: number;
  bondsWeight: number;
  stocksWeight: number;
};

const fmt = (n: number) => {
  const s = n.toFixed(1);
  return n > 0 ? s : s;
};

function PieChart({ p, size = 64 }: { p: Portfolio; size?: number }) {
  const slices = [
    { value: p.cashWeight, color: "#cbd5e1" }, // light slate (cash)
    { value: p.bondsWeight, color: "#7891b8" }, // medium slate-blue (bonds)
    { value: p.stocksWeight, color: "#2d4a73" }, // dark navy (stocks)
  ];
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 1;
  let acc = -Math.PI / 2;
  const paths: string[] = [];

  const nonZero = slices.filter((s) => s.value > 0);
  if (nonZero.length === 1) {
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill={nonZero[0]!.color} />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map((s, i) => {
        if (s.value === 0) return null;
        const angle = s.value * Math.PI * 2;
        const x1 = cx + r * Math.cos(acc);
        const y1 = cy + r * Math.sin(acc);
        const x2 = cx + r * Math.cos(acc + angle);
        const y2 = cy + r * Math.sin(acc + angle);
        const large = angle > Math.PI ? 1 : 0;
        const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
        acc += angle;
        paths.push(d);
        return <path key={i} d={d} fill={s.color} />;
      })}
    </svg>
  );
}

function pct(x: number) {
  return `${Math.round(x * 100)}%`;
}

export default function Home() {
  const { data, isLoading, error, refetch, isFetching } =
    useGetHoldingPeriodReturns({
      query: { staleTime: 1000 * 60 * 60 },
    });

  const portfolios = (data?.portfolios ?? []) as Portfolio[];
  const rows = (data?.rows ?? []) as Row[];

  const subtitle = useMemo(() => {
    if (!data) return "";
    return `Investment Holding Periods from January ${data.startYear} – December ${data.endYear}`;
  }, [data]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[820px] px-6 py-8 print:py-2 print:px-4 print:max-w-none">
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
        <header className="flex items-center gap-4 mb-2 print-break-inside-avoid">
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
          <div className="mt-6 print-break-inside-avoid">
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  {/* Pie charts row */}
                  <tr>
                    <th className="w-[110px]"></th>
                    {portfolios.map((p) => (
                      <th
                        key={p.key}
                        className="px-2 pb-1 align-bottom text-center"
                      >
                        <div className="flex justify-center">
                          <PieChart p={p} size={56} />
                        </div>
                      </th>
                    ))}
                  </tr>
                  {/* Portfolio names + allocations */}
                  <tr>
                    <th className="text-left align-top pl-3 pt-2 pb-3 font-semibold text-foreground">
                      Holding Period
                    </th>
                    {portfolios.map((p) => (
                      <th
                        key={p.key}
                        className="px-2 pt-1 pb-3 text-center align-top bg-secondary/60 first:rounded-tl-md last:rounded-tr-md"
                      >
                        <div className="font-semibold text-primary">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-muted-foreground leading-tight mt-1 font-normal">
                          <div>{pct(p.cashWeight)} Cash</div>
                          <div>{pct(p.bondsWeight)} Bonds</div>
                          <div>{pct(p.stocksWeight)} Stocks</div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr
                      key={row.years}
                      className={
                        idx % 2 === 0 ? "bg-transparent" : "bg-secondary/40"
                      }
                    >
                      <td className="pl-3 py-2 align-top font-semibold text-foreground whitespace-nowrap">
                        {row.years} Year{row.years > 1 ? "" : ""}
                      </td>
                      {portfolios.map((p) => {
                        const cell = row.cells.find(
                          (c) => c.portfolioKey === p.key,
                        );
                        if (!cell)
                          return <td key={p.key} className="px-2 py-2"></td>;
                        return (
                          <td
                            key={p.key}
                            className="px-2 py-2 text-center align-top"
                            data-testid={`cell-${p.key}-${row.years}y`}
                          >
                            <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 justify-center max-w-[110px] mx-auto text-left">
                              <span className="text-muted-foreground">
                                Best
                              </span>
                              <span className="text-right font-medium tabular-nums">
                                {fmt(cell.best)}
                              </span>
                              <span className="text-muted-foreground">
                                Average
                              </span>
                              <span className="text-right font-semibold tabular-nums text-primary">
                                {fmt(cell.average)}
                              </span>
                              <span className="text-muted-foreground">
                                Worst
                              </span>
                              <span className="text-right font-medium tabular-nums">
                                {fmt(cell.worst)}
                              </span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Assumptions */}
            <p className="mt-6 text-[10.5px] text-muted-foreground leading-snug">
              <span className="font-semibold text-foreground">
                ASSUMPTIONS:
              </span>{" "}
              Best, worst and average returns are total returns for various
              holding periods and portfolio combinations from January{" "}
              {data.startYear} to December {data.endYear} inclusive. Portfolios
              were rebalanced to their original allocation every twelve months.
              Stocks are represented by the S&amp;P/TSX Total Return Index,
              Bonds by the Canada 30 Year Total Return Governments Bond Index,
              Cash by the Canada Total Returns TBill Index.
            </p>
          </div>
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
