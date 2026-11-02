import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Layout from "@/components/Layout";
import Overview from "@/pages/Overview";
import PortfolioReturns from "@/pages/PortfolioReturns";
import LongTermGrowthPage from "@/pages/LongTermGrowthPage";
import MarketDownturnsPage from "@/pages/MarketDownturnsPage";
import IntraYearVolatilityPage from "@/pages/IntraYearVolatilityPage";
import StayingInvested from "@/pages/StayingInvested";
import InvestmentQuiz from "@/pages/InvestmentQuiz";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 1000 * 60 * 60, refetchOnWindowFocus: false },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Overview} />
        <Route path="/portfolio" component={PortfolioReturns} />
        <Route path="/growth" component={LongTermGrowthPage} />
        <Route path="/downturns" component={MarketDownturnsPage} />
        <Route path="/volatility" component={IntraYearVolatilityPage} />
        <Route path="/staying-invested" component={StayingInvested} />
        <Route path="/investment-quiz" component={InvestmentQuiz} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
