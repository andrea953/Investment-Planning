import { useGetAnnualReturns } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Printer, TrendingUp, TrendingDown } from "lucide-react";
import { useMemo, useState } from "react";

type AssetClass = {
  key: string;
  name: string;
  fullName: string;
  ticker: string;
  color: string;
};

type YearReturn = { assetKey: string; returnPct: number };

type YearData = {
  year: number;
  partial: boolean;
  ranked: YearReturn[];
};

function fmtPct(n: number) {
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(1)}%`;
}

export default function Home() {
  const { data, isLoading, isError, refetch, isFetching } =
    useGetAnnualReturns();
  const [hoverKey, setHoverKey] = useState<string | null>(null);

  const sorted = useMemo(() => {
    if (!data) return null;
    const years = [...data.years].sort((a, b) => a.year - b.year);
    return { ...data, years };
  }, [data]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[1280px] px-6 py-10 print:py-4 print:px-2">
        <Header
          generatedAt={data?.generatedAt}
          onRefresh={() => refetch()}
          refreshing={isFetching}
        />

        {isLoading && <LoadingState />}
        {isError && <ErrorState onRetry={() => refetch()} />}

        {sorted && (
          <>
            <PeriodicTable
              assetClasses={sorted.assetClasses}
              years={sorted.years}
              hoverKey={hoverKey}
              setHoverKey={setHoverKey}
            />
            <Legend
              assetClasses={sorted.assetClasses}
              hoverKey={hoverKey}
              setHoverKey={setHoverKey}
            />
            <Insights years={sorted.years} assetClasses={sorted.assetClasses} />
          </>
        )}

        <Footer />
      </div>
    </div>
  );
}

function Header({
  generatedAt,
  onRefresh,
  refreshing,
}: {
  generatedAt?: string;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const generatedDate = generatedAt
    ? new Date(generatedAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <header className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between print-break-inside-avoid">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Modern Cents
        </div>
        <h1 className="mt-2 font-serif text-4xl font-semibold leading-tight text-primary sm:text-5xl">
          Best & Worst Returns by Year
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Annual total returns for major broad-market indices, ranked best to
          worst each year. Auto-updated from live market data.
        </p>
      </div>
      <div className="flex items-center gap-3 no-print">
        <Button
          variant="outline"
          size="sm"
          onClick={onRefresh}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing…" : "Refresh data"}
        </Button>
        <Button size="sm" onClick={() => window.print()}>
          <Printer className="mr-2 h-4 w-4" />
          Print
        </Button>
        {generatedDate && (
          <span className="hidden text-xs text-muted-foreground md:inline">
            Updated {generatedDate}
          </span>
        )}
      </div>
    </header>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-10 w-full" />
      {Array.from({ length: 7 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-12 text-center">
      <div className="text-lg font-semibold text-destructive">
        Couldn't load market data
      </div>
      <p className="max-w-md text-sm text-muted-foreground">
        We couldn't fetch the latest annual returns. This usually means the
        market data service is temporarily unavailable.
      </p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}

function PeriodicTable({
  assetClasses,
  years,
  hoverKey,
  setHoverKey,
}: {
  assetClasses: AssetClass[];
  years: YearData[];
  hoverKey: string | null;
  setHoverKey: (k: string | null) => void;
}) {
  const colorMap = useMemo(
    () => new Map(assetClasses.map((a) => [a.key, a])),
    [assetClasses],
  );
  const maxRows = Math.max(...years.map((y) => y.ranked.length));

  return (
    <div className="print-break-inside-avoid">
      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `auto repeat(${years.length}, minmax(96px, 1fr))`,
          }}
        >
          {/* Header row */}
          <div className="sticky left-0 z-10 flex items-center justify-end bg-card px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Rank
          </div>
          {years.map((y) => (
            <div
              key={y.year}
              className="border-l border-border bg-secondary px-2 py-2 text-center text-sm font-semibold text-primary"
            >
              {y.year}
              {y.partial && (
                <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                  YTD
                </span>
              )}
            </div>
          ))}

          {/* Body rows: each row is one rank position (1 = best) across all years */}
          {Array.from({ length: maxRows }).map((_, rankIdx) => (
            <RankRow
              key={rankIdx}
              rankIdx={rankIdx}
              years={years}
              colorMap={colorMap}
              hoverKey={hoverKey}
              setHoverKey={setHoverKey}
              isFirst={rankIdx === 0}
              isLast={rankIdx === maxRows - 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function RankRow({
  rankIdx,
  years,
  colorMap,
  hoverKey,
  setHoverKey,
  isFirst,
  isLast,
}: {
  rankIdx: number;
  years: YearData[];
  colorMap: Map<string, AssetClass>;
  hoverKey: string | null;
  setHoverKey: (k: string | null) => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const label = isFirst ? "Best" : isLast ? "Worst" : `${rankIdx + 1}`;
  const Icon = isFirst ? TrendingUp : isLast ? TrendingDown : null;

  return (
    <>
      <div className="sticky left-0 z-10 flex items-center justify-end gap-1.5 border-t border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
        {Icon && <Icon className="h-3.5 w-3.5" />}
        {label}
      </div>
      {years.map((y) => {
        const cell = y.ranked[rankIdx];
        if (!cell) {
          return (
            <div
              key={y.year}
              className="border-l border-t border-border bg-muted/40"
            />
          );
        }
        const asset = colorMap.get(cell.assetKey);
        if (!asset) return null;
        const dimmed = hoverKey !== null && hoverKey !== cell.assetKey;
        return (
          <Tooltip key={y.year}>
            <TooltipTrigger asChild>
              <button
                onMouseEnter={() => setHoverKey(cell.assetKey)}
                onMouseLeave={() => setHoverKey(null)}
                onFocus={() => setHoverKey(cell.assetKey)}
                onBlur={() => setHoverKey(null)}
                className="group relative flex h-14 flex-col items-center justify-center border-l border-t border-border px-1 text-center transition-opacity"
                style={{
                  backgroundColor: asset.color,
                  color: "#fff",
                  opacity: dimmed ? 0.18 : 1,
                }}
                aria-label={`${asset.name} ${y.year}: ${fmtPct(cell.returnPct)}`}
              >
                <span className="text-[10px] font-medium leading-tight opacity-90 line-clamp-2">
                  {asset.name}
                </span>
                <span className="text-sm font-semibold tabular-nums leading-tight">
                  {fmtPct(cell.returnPct)}
                </span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="top">
              <div className="text-xs">
                <div className="font-semibold">{asset.fullName}</div>
                <div className="text-muted-foreground">
                  {y.year}
                  {y.partial ? " (YTD)" : ""} · Rank #{rankIdx + 1}
                </div>
                <div className="mt-1 text-base font-semibold tabular-nums">
                  {fmtPct(cell.returnPct)}
                </div>
              </div>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </>
  );
}

function Legend({
  assetClasses,
  hoverKey,
  setHoverKey,
}: {
  assetClasses: AssetClass[];
  hoverKey: string | null;
  setHoverKey: (k: string | null) => void;
}) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 print-break-inside-avoid">
      {assetClasses.map((a) => {
        const dimmed = hoverKey !== null && hoverKey !== a.key;
        return (
          <button
            key={a.key}
            onMouseEnter={() => setHoverKey(a.key)}
            onMouseLeave={() => setHoverKey(null)}
            onFocus={() => setHoverKey(a.key)}
            onBlur={() => setHoverKey(null)}
            className="flex items-start gap-2 rounded-md border border-border bg-card px-3 py-2 text-left transition-opacity hover:bg-secondary/60"
            style={{ opacity: dimmed ? 0.4 : 1 }}
          >
            <span
              className="mt-1 h-3 w-3 flex-shrink-0 rounded-sm"
              style={{ backgroundColor: a.color }}
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-foreground">
                {a.name}
              </div>
              <div className="text-[11px] text-muted-foreground line-clamp-1">
                {a.fullName}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function Insights({
  years,
  assetClasses,
}: {
  years: YearData[];
  assetClasses: AssetClass[];
}) {
  const colorMap = useMemo(
    () => new Map(assetClasses.map((a) => [a.key, a])),
    [assetClasses],
  );
  // Count first-place finishes per asset class (excluding partial year)
  const completeYears = years.filter((y) => !y.partial);
  const firstCounts = new Map<string, number>();
  const lastCounts = new Map<string, number>();
  for (const y of completeYears) {
    if (y.ranked.length === 0) continue;
    const top = y.ranked[0];
    const bottom = y.ranked[y.ranked.length - 1];
    if (top) firstCounts.set(top.assetKey, (firstCounts.get(top.assetKey) ?? 0) + 1);
    if (bottom) lastCounts.set(bottom.assetKey, (lastCounts.get(bottom.assetKey) ?? 0) + 1);
  }
  const sortedFirst = [...firstCounts.entries()].sort((a, b) => b[1] - a[1]);
  const sortedLast = [...lastCounts.entries()].sort((a, b) => b[1] - a[1]);

  const firstYear = completeYears[0]?.year;
  const lastYear = completeYears[completeYears.length - 1]?.year;

  return (
    <section className="mt-10 grid gap-4 md:grid-cols-2 print-break-inside-avoid">
      <InsightCard
        title="Most #1 finishes"
        subtitle={
          firstYear && lastYear ? `${firstYear}–${lastYear}` : undefined
        }
      >
        <ol className="space-y-1.5 text-sm">
          {sortedFirst.slice(0, 4).map(([key, count]) => {
            const a = colorMap.get(key);
            if (!a) return null;
            return (
              <li key={key} className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: a.color }}
                />
                <span className="flex-1 font-medium">{a.name}</span>
                <span className="tabular-nums text-muted-foreground">
                  {count}×
                </span>
              </li>
            );
          })}
        </ol>
      </InsightCard>
      <InsightCard
        title="Most last-place finishes"
        subtitle={
          firstYear && lastYear ? `${firstYear}–${lastYear}` : undefined
        }
      >
        <ol className="space-y-1.5 text-sm">
          {sortedLast.slice(0, 4).map(([key, count]) => {
            const a = colorMap.get(key);
            if (!a) return null;
            return (
              <li key={key} className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-sm"
                  style={{ backgroundColor: a.color }}
                />
                <span className="flex-1 font-medium">{a.name}</span>
                <span className="tabular-nums text-muted-foreground">
                  {count}×
                </span>
              </li>
            );
          })}
        </ol>
      </InsightCard>
    </section>
  );
}

function InsightCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="font-serif text-lg font-semibold text-primary">
          {title}
        </h3>
        {subtitle && (
          <span className="text-xs text-muted-foreground">{subtitle}</span>
        )}
      </div>
      {children}
    </div>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-12 border-t border-border pt-6 text-xs text-muted-foreground print-break-inside-avoid">
      <div className="space-y-2">
        <p className="font-semibold text-foreground">
          Modern Cents · info@moderncents.ca
        </p>
        <p>
          This is a general guide only and is not intended to replace
          professional financial and tax advice in any form. Please consult a
          professional financial advisor on how it relates to your situation.
          Returns shown are total returns (including reinvested distributions)
          for the indices/ETFs noted in each asset class label and are sourced
          live from public market data; figures may differ from official index
          totals due to ETF tracking error and currency.
        </p>
        <p>
          The information provided here is accurate as of the date generated
          above. © Copyright {year}. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
