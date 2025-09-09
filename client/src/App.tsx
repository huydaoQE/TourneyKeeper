import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/layout/Navigation";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Browse from "@/pages/Browse";
import TournamentDetail from "@/pages/TournamentDetail";
import TournamentWizard from "@/pages/wizard/TournamentWizard";
import Console from "@/pages/organizer/Console";
import AuthPage from "@/pages/auth-page";
import HowItWorks from "@/pages/HowItWorks";
import Pricing from "@/pages/Pricing";
import Support from "@/pages/Support";

function Router() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/tournaments" component={Browse} />
        <Route path="/tournaments/:id" component={TournamentDetail} />
        <Route path="/create" component={TournamentWizard} />
        <Route path="/wizard" component={TournamentWizard} />
        <Route path="/organizer/console/:id?" component={Console} />
        <Route path="/how-it-works" component={HowItWorks} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/support" component={Support} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background text-foreground">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
