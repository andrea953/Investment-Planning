import { Link } from "wouter";
import { 
  PieChart, 
  TrendingUp, 
  ArrowDownRight, 
  Activity, 
  Clock,
  Compass,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetAnnualHistory } from "@workspace/api-client-react";
import { RefreshCw } from "lucide-react";

const MODULES = [
  {
    href: "/portfolio",
    title: "Portfolio Returns",
    description: "Analyze historical performance across different asset mixes and time horizons.",
    icon: PieChart,
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    href: "/growth",
    title: "Long-Term Growth",
    description: "Visualize how a $100 investment grows over decades across five distinct risk profiles.",
    icon: TrendingUp,
    color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  },
  {
    href: "/staying-invested",
    title: "Staying Invested",
    description: "See the steep cost of trying to time the market by missing just the 10 best days.",
    icon: Clock,
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    href: "/downturns",
    title: "Market Downturns",
    description: "Examine the six major market declines since 1987 and their average recovery times.",
    icon: ArrowDownRight,
    color: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  {
    href: "/volatility",
    title: "Intra-Year Volatility",
    description: "Understand why sharp intra-year drops are normal, even in positive calendar years.",
    icon: Activity,
    color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  {
    href: "/investment-quiz",
    title: "Investment Management Quiz",
    description: "Reflect on how you like to invest and compare four common service models—without sharing personal financial details.",
    icon: Compass,
    color: "bg-teal-500/10 text-teal-700 dark:text-teal-400",
  },
];

export default function Overview() {
  const { data, isFetching, refetch } = useGetAnnualHistory();

  const lastRefresh = data?.generatedAt
    ? new Date(data.generatedAt).toLocaleString("en-CA", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-primary via-purple-500 to-blue-500 bg-clip-text text-transparent mb-3">
          Welcome to Market Returns &amp; Investor Perspective.
        </h1>
        <p className="text-lg text-muted-foreground max-w-3xl leading-relaxed">
          Turn decades of complex market history into understandable, actionable insights. 
          We've built this space to give you clarity and confidence when navigating market uncertainty.
        </p>
        
        {data && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground border border-border">
              Data through Dec {data.endYear}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
              className="h-7 text-xs rounded-full"
            >
              <RefreshCw className={`h-3 w-3 mr-1.5 ${isFetching ? "animate-spin" : ""}`} />
              {isFetching ? "Syncing..." : "Sync Latest"}
            </Button>
            {lastRefresh && (
              <span className="text-xs text-muted-foreground">
                Last checked {lastRefresh}
              </span>
            )}
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {MODULES.map((mod, index) => {
          const Icon = mod.icon;
          return (
            <Link key={mod.href} href={mod.href} data-testid={`link-module-${mod.href.slice(1) || "overview"}`}>
              <div 
                className="group relative flex flex-col h-full rounded-2xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:border-primary/30 cursor-pointer"
                style={{ animationDelay: `${index * 75}ms` }}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-5 ${mod.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {mod.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
                  {mod.description}
                </p>
                <div className="flex items-center text-sm font-medium text-primary mt-auto">
                  Explore module
                  <ArrowRight className="w-4 h-4 ml-1.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}

        <div className="rounded-2xl border border-border bg-secondary/50 p-6 shadow-sm flex flex-col justify-center items-center text-center">
          <h3 className="text-base font-semibold text-foreground mb-2">
            Need Personalized Advice?
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-5">
            This tool provides educational context. For a holistic financial plan tailored to your family's unique situation, consult your Modern Cents advisor.
          </p>
          <Button variant="default" className="w-full sm:w-auto shadow-sm">
            Contact Planner
          </Button>
        </div>
      </div>
    </div>
  );
}
