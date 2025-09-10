import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { LogIn, Trophy, Users, Calendar, Star, Zap, Shield, Sparkles } from "lucide-react";

export default function AuthPage() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if already logged in
  if (user) {
    setLocation("/");
    return null;
  }

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-background/95">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
          <span className="text-muted-foreground">Checking authentication...</span>
        </div>
      </div>
    );
  }

  const handleSignIn = () => {
    // Redirect to the API login endpoint for Replit authentication
    window.location.href = '/api/login';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/95 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg">
              <Trophy className="w-8 h-8 text-white" />
            </div>
          </div>
          <div>
            <h1 className="font-display font-bold text-3xl">Welcome to TournamentPro</h1>
            <p className="text-muted-foreground mt-2">
              Sign in to create and manage tournaments
            </p>
          </div>
        </div>

        {/* Sign In Card */}
        <Card className="border-border/50 shadow-xl">
          <CardHeader className="text-center pb-4">
            <CardTitle className="flex items-center justify-center gap-2">
              <LogIn className="w-5 h-5" />
              Sign In to Continue
            </CardTitle>
            <CardDescription>
              Secure authentication powered by Replit
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Button 
              onClick={handleSignIn}
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 transition-all duration-200"
              data-testid="button-sign-in"
            >
              <LogIn className="w-5 h-5 mr-2" />
              Sign In with Replit
            </Button>

            {/* Features */}
            <div className="space-y-4 pt-4 border-t border-border/50">
              <h3 className="font-semibold text-center text-sm text-muted-foreground uppercase tracking-wide">
                What you can do
              </h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/20">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Trophy className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Create Tournaments</p>
                    <p className="text-xs text-muted-foreground">Organize events with ease</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/20">
                  <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center">
                    <Users className="w-4 h-4 text-secondary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Manage Participants</p>
                    <p className="text-xs text-muted-foreground">Handle registrations and teams</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/20">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Track Matches</p>
                    <p className="text-xs text-muted-foreground">Real-time scoring and brackets</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Note */}
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>Secure OAuth authentication</span>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            New to tournament management?
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3" />
              Easy setup
            </span>
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3" />
              Fast & reliable
            </span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Professional results
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}