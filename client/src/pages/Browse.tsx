import { Navigation } from "@/components/layout/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useSearch } from "wouter";
import { Search, Filter, Calendar, MapPin, Users, Trophy, Image as ImageIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";

interface Tournament {
  id: string;
  name: string;
  slogan?: string;
  description?: string;
  imageUrl?: string;
  status: string;
  disciplineId: string;
  formatType: string;
  location?: string;
  expectedParticipants?: number;
  startsAt?: string;
  regEnd?: string;
}

interface Discipline {
  id: string;
  name: string;
  category: 'SPORT' | 'ESPORT';
}

export default function Browse() {
  const searchParams = useSearch();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>("");
  const [formatFilter, setFormatFilter] = useState<string>("all");

  // Check URL parameters for initial discipline filter
  useEffect(() => {
    const urlParams = new URLSearchParams(searchParams);
    const disciplineParam = urlParams.get('discipline');
    if (disciplineParam) {
      setSelectedDiscipline(disciplineParam);
    }
  }, [searchParams]);

  const { data: tournaments = [] } = useQuery<Tournament[]>({
    queryKey: ["/api/v1/tournaments"]
  });

  const { data: disciplines = [] } = useQuery<Discipline[]>({
    queryKey: ["/api/v1/disciplines"]
  });

  const filteredTournaments = tournaments.filter(tournament => {
    const matchesSearch = tournament.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tournament.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDiscipline = !selectedDiscipline || selectedDiscipline === "all" || tournament.disciplineId === selectedDiscipline;
    const matchesFormat = formatFilter === "all" || tournament.formatType === formatFilter;
    
    return matchesSearch && matchesDiscipline && matchesFormat;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'LIVE': return 'text-accent';
      case 'OPEN_REGISTRATION': return 'text-primary';
      case 'COMPLETED': return 'text-muted-foreground';
      default: return 'text-secondary';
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

  const upcomingTournaments = filteredTournaments.filter(t => 
    t.status === 'OPEN_REGISTRATION' || t.status === 'DRAFT'
  );
  const ongoingTournaments = filteredTournaments.filter(t => t.status === 'LIVE');
  const pastTournaments = filteredTournaments.filter(t => t.status === 'COMPLETED');

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="font-display font-bold text-4xl md:text-6xl mb-6">
              Discover <span className="gradient-text">Tournaments</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Find and join tournaments across sports and esports. From local competitions to professional leagues.
            </p>
          </div>

          {/* Filters */}
          <GlassCard className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search tournaments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-tournaments"
                />
              </div>
              
              <Select value={selectedDiscipline} onValueChange={setSelectedDiscipline}>
                <SelectTrigger data-testid="select-discipline-filter">
                  <SelectValue placeholder="All Disciplines" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Disciplines</SelectItem>
                  {disciplines.map(discipline => (
                    <SelectItem key={discipline.id} value={discipline.id}>
                      {discipline.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={formatFilter} onValueChange={setFormatFilter}>
                <SelectTrigger data-testid="select-format-filter">
                  <SelectValue placeholder="All Formats" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Formats</SelectItem>
                  <SelectItem value="PLAYOFF">Playoff</SelectItem>
                  <SelectItem value="GROUP">Group Stage</SelectItem>
                  <SelectItem value="SWISS">Swiss System</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </GlassCard>

          {/* Tournament Tabs */}
          <Tabs defaultValue="upcoming" className="space-y-8">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
              <TabsTrigger value="upcoming" data-testid="tab-upcoming">
                Upcoming ({upcomingTournaments.length})
              </TabsTrigger>
              <TabsTrigger value="ongoing" data-testid="tab-ongoing">
                Ongoing ({ongoingTournaments.length})
              </TabsTrigger>
              <TabsTrigger value="past" data-testid="tab-past">
                Past ({pastTournaments.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming">
              <TournamentGrid tournaments={upcomingTournaments} disciplines={disciplines} />
            </TabsContent>

            <TabsContent value="ongoing">
              <TournamentGrid tournaments={ongoingTournaments} disciplines={disciplines} />
            </TabsContent>

            <TabsContent value="past">
              <TournamentGrid tournaments={pastTournaments} disciplines={disciplines} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

interface TournamentGridProps {
  tournaments: Tournament[];
  disciplines: Discipline[];
}

function TournamentGrid({ tournaments, disciplines }: TournamentGridProps) {
  const getDisciplineName = (disciplineId: string) => {
    return disciplines.find(d => d.id === disciplineId)?.name || 'Unknown';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'LIVE': return 'text-accent';
      case 'OPEN_REGISTRATION': return 'text-primary';
      case 'COMPLETED': return 'text-muted-foreground';
      default: return 'text-secondary';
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

  if (tournaments.length === 0) {
    return (
      <div className="text-center py-16">
        <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-display font-bold text-xl mb-2">No tournaments found</h3>
        <p className="text-muted-foreground mb-6">Try adjusting your filters or search terms.</p>
        <Link href="/create">
          <Button data-testid="button-create-first-tournament">
            Create Your First Tournament
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {tournaments.map((tournament) => (
        <Link key={tournament.id} href={`/tournaments/${tournament.id}`}>
          <GlassCard 
            className="tournament-card cursor-pointer h-full" 
            hover 
            neonGlow={tournament.status === 'LIVE' ? 'red' : 'blue'}
            data-testid={`card-tournament-${tournament.id}`}
          >
            {/* Tournament Image */}
            {tournament.imageUrl ? (
              <div className="w-full h-48 mb-4 rounded-lg overflow-hidden bg-muted/20">
                <img 
                  src={tournament.imageUrl} 
                  alt={tournament.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Show fallback if image fails to load
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = target.nextElementSibling as HTMLElement;
                    if (fallback) fallback.style.display = 'flex';
                  }}
                />
                <div className="w-full h-full hidden items-center justify-center bg-muted/20">
                  <ImageIcon className="w-12 h-12 text-muted-foreground" />
                </div>
              </div>
            ) : (
              <div className="w-full h-48 mb-4 rounded-lg bg-muted/20 flex items-center justify-center">
                <ImageIcon className="w-12 h-12 text-muted-foreground" />
              </div>
            )}

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                {tournament.status === 'LIVE' && (
                  <div className="w-3 h-3 bg-accent rounded-full animate-pulse"></div>
                )}
                <span className={`text-sm font-semibold ${getStatusColor(tournament.status)}`}>
                  {getStatusLabel(tournament.status)}
                </span>
              </div>
              <span className="text-muted-foreground text-sm">
                {tournament.expectedParticipants || 0} teams
              </span>
            </div>

            <h3 className="font-display font-bold text-xl mb-2 line-clamp-2">
              {tournament.name}
            </h3>
            
            {tournament.slogan && (
              <p className="text-primary text-sm mb-2 italic">
                {tournament.slogan}
              </p>
            )}

            <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
              {tournament.description || 'No description available'}
            </p>

            <div className="space-y-2 text-sm">
              <div className="flex items-center text-muted-foreground">
                <Trophy className="w-4 h-4 mr-2" />
                <span>{getDisciplineName(tournament.disciplineId)}</span>
              </div>
              
              {tournament.location && (
                <div className="flex items-center text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span>{tournament.location}</span>
                </div>
              )}
              
              {tournament.startsAt && (
                <div className="flex items-center text-muted-foreground">
                  <Calendar className="w-4 h-4 mr-2" />
                  <span>{new Date(tournament.startsAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground text-sm">
                  {tournament.status === 'OPEN_REGISTRATION' ? 'Registration open' : 
                   tournament.status === 'LIVE' ? 'Tournament in progress' :
                   tournament.status === 'COMPLETED' ? 'Tournament completed' :
                   'In development'}
                </span>
                <Button size="sm" variant="ghost" className="text-primary hover:text-primary/80">
                  View Details
                </Button>
              </div>
            </div>
          </GlassCard>
        </Link>
      ))}
    </div>
  );
}
