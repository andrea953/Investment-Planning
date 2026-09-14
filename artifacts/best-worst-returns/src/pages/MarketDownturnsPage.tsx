import MarketDownturns from "@/components/MarketDownturns";

export default function MarketDownturnsPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-2">
          Market Downturns
        </h1>
        <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
          Declines are an uncomfortable but normal part of investing. Examining past crashes shows that markets have historically recovered and gone on to reach new highs.
        </p>
      </header>

      <MarketDownturns />
    </div>
  );
}
