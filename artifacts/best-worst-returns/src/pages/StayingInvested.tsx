import { Clock, TrendingUp, AlertTriangle } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from "recharts";

const DATA = [
  {
    name: "Stayed Invested",
    value: 329294,
    color: "hsl(var(--chart-5))", // Emerald-ish
    desc: "Fully invested for all days"
  },
  {
    name: "Missed 10 Best Days",
    value: 150861,
    color: "hsl(var(--destructive))", // Rose-ish
    desc: "Out of market for the 10 top days"
  }
];

function fmtDollars(v: number) {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(v);
}

function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border border-border p-3 rounded-lg shadow-lg">
        <div className="font-semibold text-foreground mb-1">{data.name}</div>
        <div className="text-2xl font-bold" style={{ color: data.color }}>
          {fmtDollars(data.value)}
        </div>
        <div className="text-xs text-muted-foreground mt-1">{data.desc}</div>
      </div>
    );
  }
  return null;
}

export default function StayingInvested() {
  const wealthGap = 329294 - 150861;

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-4">
          <TrendingUp className="w-3.5 h-3.5" />
          U.S. Market Perspective
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-2">
          The Cost of Missing Out
        </h1>
        <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
          Trying to avoid the worst days in the market often means missing the best days. 
          Those few exceptional days are responsible for a massive portion of long-term wealth creation.
        </p>
      </header>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Impact of the 10 Best Days (1989–2024)
            </h2>
            
            <div className="h-[350px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DATA} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barSize={80}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 13, fontWeight: 500 }}
                    dy={10}
                  />
                  <YAxis 
                    tickFormatter={(v) => `$${v / 1000}k`}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    dx={-10}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted)/0.4)' }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-border bg-primary p-6 sm:p-8 text-primary-foreground shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <AlertTriangle className="w-32 h-32" />
            </div>
            <div className="relative z-10">
              <div className="text-primary-foreground/80 font-medium text-sm uppercase tracking-wide mb-2">
                The Wealth Gap
              </div>
              <div className="text-4xl sm:text-5xl font-bold tracking-tight mb-2">
                {fmtDollars(wealthGap)}
              </div>
              <p className="text-primary-foreground/90 text-sm leading-relaxed mt-4">
                This is the difference between staying fully invested and missing just the <strong>10 single best days</strong> in the market over a 35-year period.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h3 className="font-semibold text-foreground mb-4">The Scenario</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex justify-between items-center py-2 border-b border-border/50">
                <span>Initial Investment</span>
                <span className="font-semibold text-foreground">$10,000</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b border-border/50">
                <span>Time Period</span>
                <span className="font-semibold text-foreground">Dec 1989 – Oct 2024</span>
              </li>
              <li className="flex justify-between items-center py-2 border-b border-border/50">
                <span>Benchmark</span>
                <span className="font-semibold text-foreground">S&P 500 Total Return</span>
              </li>
            </ul>
            <p className="mt-4 text-xs italic text-muted-foreground/80">
              The "best days" often occur within days of the "worst days" during periods of high volatility. Selling after a drop practically guarantees missing the rebound.
            </p>
          </div>
        </div>
      </div>
      
      <div className="mt-8 p-5 bg-secondary/50 rounded-xl border border-border">
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          <strong className="text-foreground uppercase tracking-wide mr-1">Source & Methodology:</strong> 
          ATB Investment Management, "Missing the 10 best days in the stock market" 
          (<a href="https://atbim.atb.com/insights/missing-the-10-best-days-in-the-stock-market/" target="_blank" rel="noreferrer" className="underline hover:text-foreground">article link</a>), citing Bloomberg data. 
          Performance based on the S&P 500 Total Return Index (U.S. Equities) in USD from Dec 31, 1989 to Oct 31, 2024. 
          "Missing the 10 best days" models a hypothetical scenario where an investor's money is not invested during the 10 trading days with the highest percentage gains over the period. 
          This assumes no transaction costs, fees, or taxes. Past performance is no guarantee of future results.
        </p>
      </div>
    </div>
  );
}
