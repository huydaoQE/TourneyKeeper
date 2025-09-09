import { Navigation } from "@/components/layout/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Link, useParams } from "wouter";
import { 
  Trophy, 
  Calendar, 
  MapPin, 
  Users, 
  Settings,
  ExternalLink,
  Crown,
  Clock,
  Target
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useTournamentDetailStore } from "@/lib/store";
import { BracketViewer } from "@/components/tournament/BracketViewer";
import { MatchCard } from "@/components/tournament/MatchCard";
import { useAuth } from "@/hooks/useAuth";
import type { Tournament, Discipline, Participant, Match, Team, Sponsor } from "@shared/schema";

interface BracketData {
  tournament: Tournament;
  divisions: any[];
  matches: Match[];
  participants: Participant[];
}

export default function TournamentDetail() {
  const { id } = useParams<{ id: string }>();
  const { selectedView, setView } = useTournamentDetailStore();
  const { user, isAuthenticated } = useAuth();

  const { data: tournament, isLoading: tournamentLoading } = useQuery<Tournament>({
    queryKey: ["/api/v1/tournaments", id],
    enabled: !!id
  });

  const { data: disciplines = [] } = useQuery<Discipline[]>({
    queryKey: ["/api/v1/disciplines"]
  });

  const { data: bracketData, isLoading: bracketLoading } = useQuery<BracketData>({
    queryKey: ["/api/v1/tournaments", id, "bracket"],
    enabled: !!id
  });

  const { data: sponsors = [] } = useQuery<Sponsor[]>({
    queryKey: ["/api/v1/tournaments", id, "sponsors"],
    enabled: !!id
  });

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["/api/v1/teams"]
  });

  if (tournamentLoading || !tournament) {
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

  const discipline = disciplines.find(d => d.id === tournament.disciplineId);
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
      case 'OPEN_REGISTRATION': return 'OPEN FOR REGISTRATION';
      case 'COMPLETED': return 'COMPLETED';
      case 'DRAFT': return 'DRAFT';
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto">
          {/* Tournament Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Badge 
                  className={`mb-2 ${getStatusColor(tournament.status)}`}
                  data-testid={`badge-status-${tournament.status.toLowerCase()}`}
                >
                  {getStatusLabel(tournament.status)}
                </Badge>
                <h1 className="font-display font-bold text-4xl md:text-6xl mb-2">
                  {tournament.name}
                </h1>
                {tournament.slogan && (
                  <p className="text-xl text-primary italic mb-4">
                    {tournament.slogan}
                  </p>
                )}
              </div>
              <div className="text-right">
                {/* Only show manage button if user owns this tournament */}
                {isAuthenticated && user && tournament.organizerId === user.id && (
                  <Link href={`/organizer/console/${tournament.id}`}>
                    <Button 
                      variant="outline" 
                      className="mb-2"
                      data-testid="button-manage-tournament"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Manage
                    </Button>
                  </Link>
                )}
                <br />
                <Button 
                  className="bg-gradient-to-r from-primary to-secondary text-primary-foreground"
                  data-testid="button-register-tournament"
                >
                  Register Now
                </Button>
              </div>
            </div>

            {/* Tournament Info Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <GlassCard className="text-center">
                <Trophy className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Discipline</p>
                <p className="font-semibold">{discipline?.name || 'Unknown'}</p>
              </GlassCard>

              <GlassCard className="text-center">
                <Users className="w-8 h-8 text-secondary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Participants</p>
                <p className="font-semibold">{tournament.expectedParticipants || 'TBD'}</p>
              </GlassCard>

              <GlassCard className="text-center">
                <Calendar className="w-8 h-8 text-accent mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Starts</p>
                <p className="font-semibold">
                  {tournament.startsAt ? new Date(tournament.startsAt).toLocaleDateString() : 'TBD'}
                </p>
              </GlassCard>

              <GlassCard className="text-center">
                <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-semibold">{tournament.location || 'Online'}</p>
              </GlassCard>
            </div>
          </div>

          {/* Navigation Tabs */}
          <Tabs value={selectedView} onValueChange={(value) => setView(value as any)} className="space-y-8">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
              <TabsTrigger value="bracket" data-testid="tab-bracket">Bracket</TabsTrigger>
              <TabsTrigger value="teams" data-testid="tab-teams">Teams</TabsTrigger>
              <TabsTrigger value="schedule" data-testid="tab-schedule">Schedule</TabsTrigger>
              <TabsTrigger value="rules" data-testid="tab-rules">Rules</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  {/* Tournament Description */}
                  <GlassCard>
                    <h3 className="font-display font-bold text-2xl mb-4">About This Tournament</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {tournament.description || 'No description provided for this tournament.'}
                    </p>
                  </GlassCard>

                  {/* Recent Matches */}
                  {bracketData && bracketData.matches.length > 0 && (
                    <GlassCard>
                      <h3 className="font-display font-bold text-2xl mb-4">Recent Matches</h3>
                      <div className="space-y-4">
                        {bracketData.matches.slice(0, 3).map((match) => (
                          <MatchCard key={match.id} match={match} teams={teams} />
                        ))}
                      </div>
                    </GlassCard>
                  )}
                </div>

                <div className="space-y-6">
                  {/* Tournament Details */}
                  <GlassCard>
                    <h3 className="font-display font-bold text-xl mb-4">Details</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Format</span>
                        <span className="font-semibold">{tournament.formatType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Registration</span>
                        <span className="font-semibold">
                          {tournament.regEnd ? new Date(tournament.regEnd).toLocaleDateString() : 'Open'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Timezone</span>
                        <span className="font-semibold">{tournament.timezone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Visibility</span>
                        <span className="font-semibold">{tournament.visibility}</span>
                      </div>
                    </div>
                  </GlassCard>

                  {/* Sponsors */}
                  {sponsors.length > 0 && (
                    <GlassCard>
                      <h3 className="font-display font-bold text-xl mb-4">Sponsors</h3>
                      <div className="space-y-4">
                        {sponsors.map((sponsor) => (
                          <div key={sponsor.id} className="flex items-center space-x-3">
                            {sponsor.logoUrl ? (
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={sponsor.logoUrl} alt={sponsor.name} />
                                <AvatarFallback>{sponsor.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                            ) : (
                              <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
                                <Crown className="w-5 h-5" />
                              </div>
                            )}
                            <div className="flex-1">
                              <p className="font-semibold">{sponsor.name}</p>
                              <p className="text-sm text-muted-foreground">{sponsor.tier}</p>
                            </div>
                            {sponsor.link && (
                              <Button size="sm" variant="ghost" asChild>
                                <a href={sponsor.link} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </GlassCard>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="bracket">
              {bracketLoading ? (
                <GlassCard>
                  <div className="text-center py-16">
                    <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading bracket...</p>
                  </div>
                </GlassCard>
              ) : bracketData ? (
                <BracketViewer data={bracketData} teams={teams} />
              ) : (
                <GlassCard>
                  <div className="text-center py-16">
                    <Target className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-display font-bold text-xl mb-2">No Bracket Available</h3>
                    <p className="text-muted-foreground">The tournament bracket hasn't been generated yet.</p>
                  </div>
                </GlassCard>
              )}
            </TabsContent>

            <TabsContent value="teams">
              <GlassCard>
                <h3 className="font-display font-bold text-2xl mb-6">Participating Teams</h3>
                {bracketData && bracketData.participants.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {bracketData.participants.map((participant) => {
                      const team = teams.find(t => t.id === participant.teamId);
                      return (
                        <GlassCard key={participant.id} className="text-center">
                          <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                            {team?.logoUrl ? (
                              <img src={team.logoUrl} alt={team.name} className="w-12 h-12 rounded-full" />
                            ) : (
                              <Trophy className="w-8 h-8 text-white" />
                            )}
                          </div>
                          <h4 className="font-display font-bold text-lg mb-1">
                            {team?.name || 'Unknown Team'}
                          </h4>
                          {team?.tag && (
                            <p className="text-primary text-sm mb-2">{team.tag}</p>
                          )}
                          {participant.seed && (
                            <Badge variant="outline" className="text-xs">
                              Seed #{participant.seed}
                            </Badge>
                          )}
                        </GlassCard>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-display font-bold text-xl mb-2">No Teams Yet</h3>
                    <p className="text-muted-foreground">Teams will appear here once registration begins.</p>
                  </div>
                )}
              </GlassCard>
            </TabsContent>

            <TabsContent value="schedule">
              <GlassCard>
                <h3 className="font-display font-bold text-2xl mb-6">Tournament Schedule</h3>
                {bracketData && bracketData.matches.length > 0 ? (
                  <div className="space-y-4">
                    {bracketData.matches
                      .filter(match => match.scheduledAt)
                      .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
                      .map((match) => (
                        <MatchCard key={match.id} match={match} teams={teams} showSchedule />
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <Clock className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-display font-bold text-xl mb-2">No Schedule Available</h3>
                    <p className="text-muted-foreground">Match schedule will be available once the tournament begins.</p>
                  </div>
                )}
              </GlassCard>
            </TabsContent>

            <TabsContent value="rules">
              <GlassCard>
                <h3 className="font-display font-bold text-2xl mb-6">Tournament Rules</h3>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-display font-semibold text-lg mb-2">Format</h4>
                    <p className="text-muted-foreground">
                      This tournament uses the <strong>{tournament.formatType}</strong> format.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-display font-semibold text-lg mb-2">Match Settings</h4>
                    <ul className="text-muted-foreground space-y-1">
                      <li>• Best of {(tournament.settingsJson as any)?.bestOf || 1}</li>
                      {(tournament.settingsJson as any)?.thirdPlace && (
                        <li>• Third place match included</li>
                      )}
                      {tournament.formatType === 'GROUP' && (
                        <>
                          <li>• Group size: {(tournament.settingsJson as any)?.groupSize || 4}</li>
                          <li>• Teams advancing: {(tournament.settingsJson as any)?.advanceCount || 2}</li>
                        </>
                      )}
                      {tournament.formatType === 'SWISS' && (
                        <li>• Number of rounds: {(tournament.settingsJson as any)?.rounds || 5}</li>
                      )}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-display font-semibold text-lg mb-2">General Rules</h4>
                    <ul className="text-muted-foreground space-y-1">
                      <li>• All matches must be played on time</li>
                      <li>• No substitutions allowed after tournament starts</li>
                      <li>• Disputes must be reported within 24 hours</li>
                      <li>• Tournament organizer decisions are final</li>
                    </ul>
                  </div>
                </div>
              </GlassCard>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
