import { Navigation } from "@/components/layout/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useParams, Link, useLocation } from "wouter";
import { 
  Settings, 
  Users, 
  Shuffle, 
  Calendar, 
  Trophy, 
  PaintBucket, 
  BarChart3,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Shield,
  Grid3X3
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useOrganizerConsoleStore } from "@/lib/store";
import { SetupChecklist } from "@/components/organizer/SetupChecklist";
import { ParticipantManager } from "@/components/organizer/ParticipantManager";
import { SeedingManager } from "@/components/organizer/SeedingManager";
import { MatchManager } from "@/components/organizer/MatchManager";
import { ContentManager } from "@/components/organizer/ContentManager";
import { useAuth } from "@/hooks/useAuth";
import type { Tournament, Participant, Match } from "@shared/schema";
import { useEffect } from "react";

export default function Console() {
  const { id } = useParams<{ id?: string }>();
  const { activeTab, setActiveTab } = useOrganizerConsoleStore();
  const { user, isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: tournament, isLoading: tournamentLoading } = useQuery<Tournament>({
    queryKey: ["/api/v1/tournaments", id],
    enabled: !!id && isAuthenticated
  });

  const { data: participants = [] } = useQuery<Participant[]>({
    queryKey: ["/api/v1/tournaments", id, "participants"],
    enabled: !!id && isAuthenticated
  });

  const { data: bracketData } = useQuery<{ tournament: Tournament; divisions: any[]; matches: Match[]; participants: Participant[] }>({
    queryKey: ["/api/v1/tournaments", id, "bracket"],
    enabled: !!id && isAuthenticated
  });

  // Authentication and authorization checks
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation('/auth');
    }
  }, [isAuthenticated, isLoading, setLocation]);

  useEffect(() => {
    if (tournament && user && tournament.organizerId !== user.id) {
      // User is not the owner, redirect to tournament detail page
      setLocation(`/tournaments/${id}`);
    }
  }, [tournament, user, id, setLocation]);

  if (isLoading || tournamentLoading || !tournament) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-24 px-4">
          <div className="container mx-auto">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-muted rounded w-1/3"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1,2,3].map(i => (
                  <div key={i} className="h-32 bg-muted rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Additional check after loading - ensure user owns this tournament
  if (tournament && user && tournament.organizerId !== user.id) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-32 pb-20 px-4">
          <div className="container mx-auto text-center">
            <div className="max-w-md mx-auto">
              <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-6" />
              <h1 className="font-display font-bold text-2xl mb-4">Access Denied</h1>
              <p className="text-muted-foreground mb-6">
                You can only manage tournaments that you created.
              </p>
              <div className="flex gap-4 justify-center">
                <Link href={`/tournaments/${id}`}>
                  <Button variant="outline" data-testid="button-view-tournament">
                    View Tournament
                  </Button>
                </Link>
                <Link href="/tournaments">
                  <Button data-testid="button-browse-tournaments">
                    Browse Tournaments
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'LIVE': return 'bg-accent text-accent-foreground';
      case 'OPEN_REGISTRATION': return 'bg-primary text-primary-foreground';
      case 'COMPLETED': return 'bg-muted text-muted-foreground';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'LIVE': return 'LIVE';
      case 'OPEN_REGISTRATION': return 'OPEN';
      case 'COMPLETED': return 'COMPLETED';
      case 'DRAFT': return 'DRAFT';
      default: return status;
    }
  };

  const tabs = [
    { id: 'setup', label: 'Setup', icon: Settings },
    { id: 'participants', label: 'Participants', icon: Users },
    { id: 'seeding', label: 'Seeding', icon: Shuffle },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'matches', label: 'Matches', icon: Trophy },
    { id: 'content', label: 'Content', icon: PaintBucket },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <Link href={`/tournaments/${tournament.id}`}>
                <Button variant="ghost" size="sm" data-testid="button-back-to-tournament">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Tournament
                </Button>
              </Link>
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="font-display font-bold text-3xl md:text-4xl">
                    {tournament.name}
                  </h1>
                  <Badge className={getStatusColor(tournament.status)}>
                    {getStatusLabel(tournament.status)}
                  </Badge>
                </div>
                <p className="text-muted-foreground">Tournament Management Console</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <Link href={`/tournaments/${tournament.id}`}>
                <Button variant="outline" data-testid="button-view-public">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Public Page
                </Button>
              </Link>
              
              {tournament.status === 'DRAFT' && (
                <Button 
                  className="bg-gradient-to-r from-primary to-secondary text-primary-foreground neon-glow"
                  data-testid="button-publish-tournament"
                >
                  <Trophy className="w-4 h-4 mr-2" />
                  Publish Tournament
                </Button>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className={`grid grid-cols-1 gap-4 mb-8 ${tournament.formatType === 'GROUP' ? 'md:grid-cols-5' : 'md:grid-cols-4'}`}>
            <GlassCard className="text-center">
              <Users className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">{participants.length}</p>
              <p className="text-sm text-muted-foreground">Participants</p>
            </GlassCard>
            
            {/* Groups Card (only for GROUP format) */}
            {tournament.formatType === 'GROUP' && (
              <GlassCard className="text-center">
                <Grid3X3 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <p className="text-2xl font-bold">
                  {(() => {
                    const settings = tournament.settingsJson as any;
                    const teamsPerGroup = settings?.groupSize || 4;
                    return Math.ceil(participants.length / teamsPerGroup);
                  })()}
                </p>
                <p className="text-sm text-muted-foreground">Groups</p>
              </GlassCard>
            )}
            
            <GlassCard className="text-center">
              <Trophy className="w-8 h-8 text-secondary mx-auto mb-2" />
              <p className="text-2xl font-bold">
                {bracketData?.matches?.filter((m: Match) => m.status === 'FINAL').length || 0}
              </p>
              <p className="text-sm text-muted-foreground">Completed Matches</p>
            </GlassCard>
            
            <GlassCard className="text-center">
              <Calendar className="w-8 h-8 text-accent mx-auto mb-2" />
              <p className="text-2xl font-bold">
                {bracketData?.matches?.filter((m: Match) => m.scheduledAt).length || 0}
              </p>
              <p className="text-sm text-muted-foreground">Scheduled Matches</p>
            </GlassCard>
            
            <GlassCard className="text-center">
              <CheckCircle className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">
                {tournament.status === 'DRAFT' ? '0' : 
                 tournament.status === 'OPEN_REGISTRATION' ? '25' :
                 tournament.status === 'LIVE' ? '75' : '100'}%
              </p>
              <p className="text-sm text-muted-foreground">Progress</p>
            </GlassCard>
          </div>

          {/* Main Console Tabs */}
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
            <TabsList className="grid w-full grid-cols-7 mb-8 h-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger 
                    key={tab.id} 
                    value={tab.id}
                    className="flex flex-col items-center p-3"
                    data-testid={`tab-${tab.id}`}
                  >
                    <Icon className="w-4 h-4 mb-1" />
                    <span className="text-xs">{tab.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <TabsContent value="setup">
              <SetupChecklist tournament={tournament} participants={participants} />
            </TabsContent>

            <TabsContent value="participants">
              <ParticipantManager tournamentId={tournament.id} />
            </TabsContent>

            <TabsContent value="seeding">
              <SeedingManager tournamentId={tournament.id} />
            </TabsContent>

            <TabsContent value="schedule">
              <div className="space-y-6">
                <GlassCard className="p-6">
                  <h3 className="font-display font-bold text-xl mb-4">Tournament Schedule</h3>
                  <p className="text-muted-foreground mb-4">
                    Manage match scheduling and venue assignments.
                  </p>
                  <div className="text-center py-16">
                    <Calendar className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-display font-bold text-xl mb-2">Schedule Management</h3>
                    <p className="text-muted-foreground">Coming soon - Advanced scheduling features</p>
                  </div>
                </GlassCard>
              </div>
            </TabsContent>

            <TabsContent value="matches">
              <MatchManager tournamentId={tournament.id} />
            </TabsContent>

            <TabsContent value="content">
              <ContentManager tournamentId={tournament.id} />
            </TabsContent>

            <TabsContent value="analytics">
              <div className="space-y-6">
                <GlassCard className="p-6">
                  <h3 className="font-display font-bold text-xl mb-4">Tournament Analytics</h3>
                  <p className="text-muted-foreground mb-4">
                    Track registration, participation, and completion metrics.
                  </p>
                  <div className="text-center py-16">
                    <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-display font-bold text-xl mb-2">Analytics Dashboard</h3>
                    <p className="text-muted-foreground">Coming soon - Detailed tournament analytics</p>
                  </div>
                </GlassCard>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
