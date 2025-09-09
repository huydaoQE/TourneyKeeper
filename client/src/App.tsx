import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { Navigation } from "@/components/layout/Navigation";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import AuthenticatedHome from "@/pages/AuthenticatedHome";
import Browse from "@/pages/Browse";
import TournamentDetail from "@/pages/TournamentDetail";
import TournamentWizard from "@/pages/wizard/TournamentWizard";
import Console from "@/pages/organizer/Console";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <Switch>
        {isAuthenticated ? (
          <>
            <Route path="/" component={AuthenticatedHome} />
            <Route path="/tournaments" component={Browse} />
            <Route path="/tournaments/:id" component={TournamentDetail} />
            <Route path="/create" component={TournamentWizard} />
            <Route path="/wizard" component={TournamentWizard} />
            <Route path="/organizer/console/:id?" component={Console} />
          </>
        ) : (
          <>
            <Route path="/" component={Landing} />
            <Route path="/tournaments" component={Browse} />
            <Route path="/tournaments/:id" component={TournamentDetail} />
          </>
        )}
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
