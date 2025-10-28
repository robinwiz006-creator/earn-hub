import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WalletProvider, useWallet } from "@/contexts/WalletContext";
import { Button } from "@/components/ui/button";
import { Wallet, LayoutDashboard, Search, Shield, Menu, X } from "lucide-react";
import { useState } from "react";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Quests from "@/pages/Quests";
import QuestDetail from "@/pages/QuestDetail";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

function Navigation() {
  const { walletAddress, isConnected, connect, disconnect, isAdmin } = useWallet();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: "/", label: "Home", icon: null, show: true },
    { path: "/quests", label: "Quests", icon: Search, show: isConnected },
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, show: isConnected },
    { path: "/admin", label: "Admin", icon: Shield, show: isAdmin },
  ];

  const formatAddress = (addr: string) => {
    if (addr === "ADMIN_WALLET_ADDRESS") return "Admin";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <nav className="border-b sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/">
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent cursor-pointer">
              EarnHub
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navItems.filter(item => item.show).map((item) => (
              <Link key={item.path} href={item.path}>
                <span
                  className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary cursor-pointer ${
                    location === item.path
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                  data-testid={`nav-link-${item.label.toLowerCase()}`}
                >
                  {item.icon && <item.icon className="h-4 w-4" />}
                  {item.label}
                </span>
              </Link>
            ))}
          </div>

          {/* Wallet Button */}
          <div className="hidden md:block">
            {isConnected ? (
              <div className="flex items-center gap-2">
                <div className="text-sm text-muted-foreground">
                  {formatAddress(walletAddress!)}
                </div>
                <Button variant="outline" onClick={disconnect} data-testid="button-disconnect">
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button onClick={connect} data-testid="button-connect">
                <Wallet className="h-4 w-4 mr-2" />
                Connect Wallet
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col gap-4">
              {navItems.filter(item => item.show).map((item) => (
                <Link key={item.path} href={item.path}>
                  <span
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-primary cursor-pointer ${
                      location === item.path
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    {item.icon && <item.icon className="h-4 w-4" />}
                    {item.label}
                  </span>
                </Link>
              ))}
              <div className="pt-2 border-t">
                {isConnected ? (
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      {formatAddress(walletAddress!)}
                    </div>
                    <Button variant="outline" onClick={disconnect} className="w-full">
                      Disconnect
                    </Button>
                  </div>
                ) : (
                  <Button onClick={connect} className="w-full">
                    <Wallet className="h-4 w-4 mr-2" />
                    Connect Wallet
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/quests" component={Quests} />
      <Route path="/quest/:id" component={QuestDetail} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WalletProvider>
          <div className="min-h-screen flex flex-col">
            <Navigation />
            <main className="flex-1">
              <Router />
            </main>
          </div>
          <Toaster />
        </WalletProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
