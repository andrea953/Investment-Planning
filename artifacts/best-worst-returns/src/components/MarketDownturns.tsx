import { ArrowDownRight, CalendarClock, ExternalLink, TrendingUp } from "lucide-react";

type Downturn = {
  name: string;
  period: string;
  decline: string;
};

const DOWNTURNS: Downturn[] = [
  { name: "Black Monday", period: "Jul 1987 – Nov 1987", decline: "-25.4%" },
  { name: "Dot Com Bubble", period: "Aug 2000 – Sep 2002", decline: "-43.2%" },
  { name: "U.S. Financial Crisis", period: "May 2008 – Feb 2009", decline: "-43.3%" },
  { name: "Stock Market Downturn", period: "Mar 2011 – May 2012", decline: "-15.8%" },
  { name: "Coronavirus Crash", period: "Jan 2020 – Mar 2020", decline: "-24.2%" },
  { name: "Global Trade War", period: "Jan 2025 – Apr 8, 2025", decline: "-12.3%" },
];

export default function MarketDownturns() {
  return (
    <section className="mt-6 rounded-xl border border-border bg-card p-4 sm:p-6 print-break-inside-avoid">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <ArrowDownRight className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">
              Six Major Market Downturns
            </h3>
          </div>
          <p className="mt-1 text-xs text-muted-foreground max-w-2xl">
            Historical declines in the S&amp;P/TSX Total Return Index. These
            are market downturns, not a list of formally dated recessions.
          </p>
        </div>
        <a
          href="https://my.freshplan.ca/content/.OGES"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          View source infographic
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DOWNTURNS.map((downturn) => (
          <div
            key={downturn.name}
            className="rounded-lg border border-border bg-background/60 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-foreground">
                  {downturn.name}
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">
                  {downturn.period}
                </div>
              </div>
              <div className="shrink-0 text-lg font-bold tabular-nums text-destructive">
                {downturn.decline}
              </div>
            </div>
            <div className="mt-3 h-1 rounded-full bg-destructive/15">
              <div
                className="h-1 rounded-full bg-destructive/70"
                style={{ width: `${Math.min(100, Math.abs(Number(downturn.decline.slice(0, -1))) * 2)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-secondary/40 p-4">
          <div className="flex items-center gap-2 text-primary">
            <CalendarClock className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Average recovery time
            </span>
          </div>
          <div className="mt-2 text-3xl font-bold tabular-nums text-foreground">
            17.3 <span className="text-base font-semibold">months</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Average time for the index to return to its previous high after
            these downturns.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-secondary/40 p-4">
          <div className="flex items-center gap-2 text-primary">
            <TrendingUp className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              First 12 months after the bottom
            </span>
          </div>
          <div className="mt-2 text-3xl font-bold tabular-nums text-foreground">
            32.5<span className="text-base font-semibold">%</span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Average index increase during the first twelve months following
            the bottom of these downturns.
          </p>
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-snug text-muted-foreground">
        Source: Modern Cents, “Market Spotlight: A Historical Perspective,”
        published March 31, 2026. Calculations use month-end closing values of
        the S&amp;P/TSX Total Return Index. The source reports recovery as an
        average across the six events; it does not provide a separate recovery
        duration for each event.
      </p>
    </section>
  );
}