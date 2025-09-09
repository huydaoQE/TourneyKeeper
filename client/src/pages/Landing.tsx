import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { Trophy, Users, Calendar, Award, Play } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto text-center">
          <h1 className="font-display font-bold text-5xl md:text-7xl mb-6 leading-tight">
            Create Epic <span className="gradient-text">Tournaments</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            The ultimate platform for organizing sports and esports tournaments. 
            From local competitions to professional leagues.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6 neon-glow"
              onClick={() => window.location.href = '/api/login'}
              data-testid="button-get-started"
            >
              <Play className="w-5 h-5 mr-2" />
              Get Started
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="text-lg px-8 py-6"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 px-4">
        <div className="container mx-auto">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-center mb-16">
            Everything You Need to Run Tournaments
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <GlassCard className="p-6 text-center">
              <Trophy className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-display font-bold text-xl mb-2">Multiple Formats</h3>
              <p className="text-muted-foreground">
                Playoffs, groups, Swiss system, and custom formats
              </p>
            </GlassCard>
            
            <GlassCard className="p-6 text-center">
              <Users className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-display font-bold text-xl mb-2">Team Management</h3>
              <p className="text-muted-foreground">
                Easy registration, seeding, and participant tracking
              </p>
            </GlassCard>
            
            <GlassCard className="p-6 text-center">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-display font-bold text-xl mb-2">Smart Scheduling</h3>
              <p className="text-muted-foreground">
                Automated match scheduling with venue management
              </p>
            </GlassCard>
            
            <GlassCard className="p-6 text-center">
              <Award className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="font-display font-bold text-xl mb-2">Live Results</h3>
              <p className="text-muted-foreground">
                Real-time scoring and bracket updates
              </p>
            </GlassCard>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 px-4 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="container mx-auto text-center">
          <h2 className="font-display font-bold text-3xl md:text-4xl mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of organizers who trust us with their tournaments
          </p>
          <Button 
            size="lg" 
            className="text-lg px-8 py-6 neon-glow"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-start-organizing"
          >
            <Trophy className="w-5 h-5 mr-2" />
            Start Organizing
          </Button>
        </div>
      </div>
    </div>
  );
}