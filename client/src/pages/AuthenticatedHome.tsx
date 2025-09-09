import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Plus, Trophy, Calendar, Users, LogOut } from "lucide-react";
import { Link } from "wouter";
import type { Tournament } from "@shared/schema";

export default function AuthenticatedHome() {
  const { user } = useAuth();
  
  const { data: tournaments = [], isLoading } = useQuery<Tournament[]>({
    queryKey: ["/api/v1/tournaments"]
  });

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="pt-32 pb-20 px-4">
        <div className="container mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
            <div>
              <h1 className="font-display font-bold text-4xl md:text-5xl mb-4">
                Welcome back, {user?.firstName || 'Organizer'}!
              </h1>
              <p className="text-xl text-muted-foreground">
                Manage your tournaments and create amazing competitions
              </p>
            </div>
            <div className="flex gap-4 mt-4 md:mt-0">
              <Button onClick={handleLogout} variant="outline" data-testid="button-logout">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Link href="/wizard" className="block">
              <GlassCard className="p-6 hover:neon-glow transition-all duration-300 cursor-pointer">
                <Plus className="w-8 h-8 mb-4 text-primary" />
                <h3 className="font-display font-bold text-xl mb-2">Create Tournament</h3>
                <p className="text-muted-foreground">Start organizing a new tournament</p>
              </GlassCard>
            </Link>
            
            <GlassCard className="p-6">
              <Trophy className="w-8 h-8 mb-4 text-primary" />
              <h3 className="font-display font-bold text-xl mb-2">{tournaments.length}</h3>
              <p className="text-muted-foreground">Total Tournaments</p>
            </GlassCard>
            
            <GlassCard className="p-6">
              <Users className="w-8 h-8 mb-4 text-primary" />
              <h3 className="font-display font-bold text-xl mb-2">
                {tournaments.reduce((sum, t) => sum + (t.expectedParticipants || 0), 0)}
              </h3>
              <p className="text-muted-foreground">Total Participants</p>
            </GlassCard>
          </div>

          {/* Recent Tournaments */}
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-display font-bold text-2xl">Your Tournaments</h2>
              <Link href="/wizard">
                <Button data-testid="button-create-tournament">
                  <Plus className="w-4 h-4 mr-2" />
                  Create New
                </Button>
              </Link>
            </div>

            {isLoading ? (
              <div className="text-center py-16">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading tournaments...</p>
              </div>
            ) : tournaments.length === 0 ? (
              <GlassCard className="p-12 text-center">
                <Trophy className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="font-display font-bold text-xl mb-2">No tournaments yet</h3>
                <p className="text-muted-foreground mb-6">
                  Create your first tournament to get started
                </p>
                <Link href="/wizard">
                  <Button size="lg" data-testid="button-create-first-tournament">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Tournament
                  </Button>
                </Link>
              </GlassCard>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tournaments.map((tournament) => (
                  <Link key={tournament.id} href={`/tournaments/${tournament.id}`}>
                    <GlassCard className="p-6 hover:neon-glow transition-all duration-300 cursor-pointer">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="font-display font-bold text-lg">{tournament.name}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          tournament.status === 'DRAFT' ? 'bg-gray-500/20 text-gray-400' :
                          tournament.status === 'LIVE' ? 'bg-green-500/20 text-green-400' :
                          'bg-blue-500/20 text-blue-400'
                        }`}>
                          {tournament.status}
                        </span>
                      </div>
                      
                      {tournament.slogan && (
                        <p className="text-muted-foreground mb-4">{tournament.slogan}</p>
                      )}
                      
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          {tournament.expectedParticipants || 0} teams
                        </div>
                        {tournament.startsAt && (
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(tournament.startsAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </GlassCard>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}