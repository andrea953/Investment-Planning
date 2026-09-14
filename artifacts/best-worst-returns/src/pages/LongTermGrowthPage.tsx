import { useGetAnnualHistory } from "@workspace/api-client-react";
import GrowthChart from "@/components/GrowthChart";
import { RefreshCw } from "lucide-react";

type AnnualRow = { year: number; stocks: number; bonds: number; cash: number };

const PRESETS = [
  { name: "Conservative", cash: 10, bonds: 70, stocks: 20 },
  { name: "Moderately Conservative", cash: 5, bonds: 55, stocks: 40 },
  { name: "Balanced", cash: 5, bonds: 35, stocks: 60 },
  { name: "Growth", cash: 2, bonds: 18, stocks: 80 },
  { name: "Aggressive Growth", cash: 2, bonds: 3, stocks: 95 },
];

export default function LongTermGrowthPage() {
  const { data, isLoading, error } = useGetAnnualHistory();
  const rows = (data?.rows ?? []) as AnnualRow[];

  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-2">
          Long-Term Growth
        </h1>
        <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
          Track the compounding effect of time across five standardized risk profiles. 
          See how historical events impacted overall trajectories.
        </p>
      </header>

      {error && (
        <div className="mb-8 p-4 rounded-lg bg-destructive/10 text-destructive text-sm font-medium">
          Failed to load historical data. Please try refreshing.
        </div>
      )}

      {(isLoading || !data) && !error && (
        <div className="py-20 flex flex-col items-center justify-center text-muted-foreground">
          <RefreshCw className="h-8 w-8 animate-spin mb-4 text-primary/50" />
          <p>Loading historical market data...</p>
        </div>
      )}

      {data && (
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-sm">
          <GrowthChart rows={rows} presets={PRESETS} />
        </section>
      )}
    </div>
  );
}
