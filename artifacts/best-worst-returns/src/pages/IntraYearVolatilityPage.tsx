import IntraYearVolatility from "@/components/IntraYearVolatility";

export default function IntraYearVolatilityPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <header className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mb-2">
          Intra-Year Volatility
        </h1>
        <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
          A calendar year can finish with a strong gain even after experiencing a sharp, double-digit decline along the way. Volatility is the toll we pay for returns.
        </p>
      </header>

      <IntraYearVolatility />
    </div>
  );
}
