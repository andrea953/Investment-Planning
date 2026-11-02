import { Link, useLocation } from "wouter";
import { 
  Home, 
  PieChart, 
  TrendingUp, 
  ArrowDownRight, 
  Activity, 
  Clock,
  Compass,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/portfolio", label: "Portfolio Returns", icon: PieChart },
  { href: "/growth", label: "Long-Term Growth", icon: TrendingUp },
  { href: "/downturns", label: "Market Downturns", icon: ArrowDownRight },
  { href: "/volatility", label: "Intra-Year Volatility", icon: Activity },
  { href: "/staying-invested", label: "Staying Invested", icon: Clock },
  { href: "/investment-quiz", label: "Investment Management Quiz", icon: Compass },
];

const logoUrl = `${import.meta.env.BASE_URL}logo.jpeg`;

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  const NavContent = () => (
    <>
      <div className="flex items-center gap-3 mb-8 px-2">
        <img
          src={logoUrl}
          alt="Modern Cents"
          className="h-10 w-10 rounded-lg object-cover shadow-sm shrink-0"
        />
        <div className="font-bold tracking-tight text-foreground leading-tight">
          Modern Cents<br />
          <span className="text-xs font-normal text-muted-foreground">Market Returns &amp; Investor Perspective</span>
        </div>
      </div>
      
      <nav className="space-y-1.5 flex-1">
        {NAV_LINKS.map((link) => {
          const isActive = location === link.href;
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} onClick={closeMenu} data-testid={`link-nav-${link.href.slice(1) || "overview"}`}>
              <div
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                {link.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 pt-6 border-t border-border/50 text-[11px] text-muted-foreground space-y-3 px-2">
        <Button 
          variant="outline" 
          className="w-full justify-center text-xs h-8 bg-background" 
          onClick={() => window.print()}
          data-testid="button-print-page"
        >
          Print / Save PDF
        </Button>
        <p className="leading-relaxed">
          Educational purposes only. Not personalized financial advice. Eligibility and limits vary.
        </p>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside id="sidebar" className="hidden md:flex flex-col w-64 border-r border-border bg-card/50 backdrop-blur-sm px-4 py-6 sticky top-0 h-screen overflow-y-auto shrink-0">
        <NavContent />
      </aside>

      {/* Mobile Header & Nav */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-card/90 backdrop-blur-md border-b border-border flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-2">
          <img
            src={logoUrl}
            alt="Modern Cents"
            className="h-8 w-8 rounded-md object-cover shadow-sm shrink-0"
          />
          <span className="font-bold text-sm">Market Returns &amp; Investor Perspective</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} data-testid="button-mobile-menu">
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-14 bg-background z-40 p-4 flex flex-col overflow-y-auto animate-in fade-in slide-in-from-bottom-2">
          <NavContent />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 md:pt-0 pt-14">
        <div className="flex-1 w-full max-w-[1100px] mx-auto p-4 sm:p-6 lg:p-10">
          {children}
        </div>
        
        {/* Footer */}
        <footer className="w-full border-t border-border bg-card/30 mt-auto">
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 py-8 print-break-inside-avoid">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div className="text-sm">
                <div className="font-semibold text-foreground">Modern Cents</div>
                <div className="text-muted-foreground">info@moderncents.ca</div>
              </div>
            </div>
            
            <div className="text-[11px] text-muted-foreground leading-relaxed grid gap-6 md:grid-cols-2">
              <div>
                <div className="font-medium text-foreground/80 mb-2">Data sources</div>
                <ul className="space-y-1.5 list-disc pl-4">
                  <li>
                    <span className="font-medium">Stocks:</span> S&P/TSX
                    Composite Total Return Index (1951–2024); XIC.TO for later years.
                  </li>
                  <li>
                    <span className="font-medium">Bonds:</span> FTSE Canada Long
                    Term Government Bond Index (1951–2024); XLB.TO for later years.
                  </li>
                  <li>
                    <span className="font-medium">Cash:</span> Government of Canada
                    91-day Treasury Bills (1951–2024); CBIL.TO for later years.
                  </li>
                  <li>
                    <span className="font-medium">Global Equities:</span> MSCI World Index via LSEG Datastream & J.P. Morgan Asset Management.
                  </li>
                  <li>
                    <span className="font-medium">U.S. Equities (Staying Invested):</span> S&P 500 Total Return Index via Bloomberg & ATB Investment Management.
                  </li>
                </ul>
              </div>
              <div>
                <div className="font-medium text-foreground/80 mb-2">Disclaimer</div>
                <p className="mb-2">
                  Historical figures compiled from widely published Canadian
                  capital market history and external investment management sources. ETF returns are total returns computed from adjusted closing prices.
                </p>
                <p>
                  This is a general guide only and is not intended to replace
                  professional financial and tax advice in any form. Please consult a
                  professional financial advisor on how it relates to your situation.
                  Past performance is not a reliable indicator of future results.
                </p>
                <p className="mt-4">
                  © Copyright {new Date().getFullYear()} Modern Cents. All Rights Reserved.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
