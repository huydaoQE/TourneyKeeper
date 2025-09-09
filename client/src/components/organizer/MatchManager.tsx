import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Trophy, 
  Calendar, 
  Clock, 
  MapPin, 
  Edit, 
  Play, 
  Pause, 
  CheckCircle,
  AlertTriangle,
  Filter
} from "lucide-react";
import { MatchCard } from "@/components/tournament/MatchCard";
import { ScoreReportModal } from "@/components/modals/ScoreReportModal";
import { useOrganizerConsoleStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import type { Match, Team } from "@shared/schema";

interface MatchManagerProps {
  tournamentId: string;
}

export function MatchManager({ tournamentId }: MatchManagerProps) {
  const { toast } = useToast();
  const { showScoreModal, selectedMatch, setShowScoreModal, setSelectedMatch } = useOrganizerConsoleStore();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [roundFilter, setRoundFilter] = useState<string>("all");

  const { data: bracketData, isLoading } = useQuery({
    queryKey: ["/api/v1/tournaments", tournamentId, "bracket"],
    enabled: !!tournamentId
  });

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["/api/v1/teams"]
  });

  const updateMatchMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Match> }) =>
      fetch(`/api/v1/matches/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/v1/tournaments", tournamentId, "bracket"] 
      });
      toast({
        title: "Match Updated",
        description: "Match has been updated successfully."
      });
    }
  });

  if (isLoading || !bracketData) {
    return (
      <GlassCard className="p-6">
        <div className="text-center py-16">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading matches...</p>
        </div>
      </GlassCard>
    );
  }

  const matches: Match[] = bracketData.matches || [];
  const rounds = [...new Set(matches.map(m => m.round))].sort((a, b) => a - b);

  const filteredMatches = matches.filter(match => {
    const matchesStatus = statusFilter === "all" || match.status === statusFilter;
    const matchesRound = roundFilter === "all" || match.round.toString() === roundFilter;
    return matchesStatus && matchesRound;
  });

  const getMatchStats = () => {
    const total = matches.length;
    const pending = matches.filter(m => m.status === 'PENDING').length;
    const scheduled = matches.filter(m => m.status === 'SCHEDULED').length;
    const live = matches.filter(m => m.status === 'LIVE').length;
    const completed = matches.filter(m => m.status === 'FINAL').length;
    const reported = matches.filter(m => m.status === 'REPORTED').length;

    return { total, pending, scheduled, live, completed, reported };
  };

  const stats = getMatchStats();

  const handleScoreReport = (matchId: string) => {
    setSelectedMatch(matchId);
    setShowScoreModal(true);
  };

  const handleMatchUpdate = (matchId: string, data: Partial<Match>) => {
    updateMatchMutation.mutate({ id: matchId, data });
  };

  const groupedMatches = filteredMatches.reduce((acc, match) => {
    const status = match.status;
    if (!acc[status]) acc[status] = [];
    acc[status].push(match);
    return acc;
  }, {} as Record<string, Match[]>);

  if (matches.length === 0) {
    return (
      <GlassCard className="p-6">
        <div className="text-center py-16">
          <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-display font-bold text-xl mb-2">No Matches Generated</h3>
          <p className="text-muted-foreground mb-6">
            Generate the tournament bracket first to create matches.
          </p>
          <Button data-testid="button-generate-matches">
            <Trophy className="w-4 h-4 mr-2" />
            Generate Bracket
          </Button>
        </div>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      {/* Match Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <GlassCard className="text-center">
          <Trophy className="w-6 h-6 text-primary mx-auto mb-2" />
          <p className="text-xl font-bold">{stats.total}</p>
          <p className="text-xs text-muted-foreground">Total</p>
        </GlassCard>
        
        <GlassCard className="text-center">
          <Clock className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
          <p className="text-xl font-bold">{stats.pending}</p>
          <p className="text-xs text-muted-foreground">Pending</p>
        </GlassCard>
        
        <GlassCard className="text-center">
          <Calendar className="w-6 h-6 text-blue-500 mx-auto mb-2" />
          <p className="text-xl font-bold">{stats.scheduled}</p>
          <p className="text-xs text-muted-foreground">Scheduled</p>
        </GlassCard>
        
        <GlassCard className="text-center">
          <Play className="w-6 h-6 text-accent mx-auto mb-2" />
          <p className="text-xl font-bold">{stats.live}</p>
          <p className="text-xs text-muted-foreground">Live</p>
        </GlassCard>
        
        <GlassCard className="text-center">
          <AlertTriangle className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
          <p className="text-xl font-bold">{stats.reported}</p>
          <p className="text-xs text-muted-foreground">Reported</p>
        </GlassCard>
        
        <GlassCard className="text-center">
          <CheckCircle className="w-6 h-6 text-green-500 mx-auto mb-2" />
          <p className="text-xl font-bold">{stats.completed}</p>
          <p className="text-xs text-muted-foreground">Completed</p>
        </GlassCard>
      </div>

      {/* Filters */}
      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-48" data-testid="select-match-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Matches</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="SCHEDULED">Scheduled</SelectItem>
              <SelectItem value="LIVE">Live</SelectItem>
              <SelectItem value="REPORTED">Reported</SelectItem>
              <SelectItem value="FINAL">Completed</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={roundFilter} onValueChange={setRoundFilter}>
            <SelectTrigger className="w-full md:w-48" data-testid="select-round-filter">
              <SelectValue placeholder="Filter by round" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Rounds</SelectItem>
              {rounds.map(round => (
                <SelectItem key={round} value={round.toString()}>
                  Round {round}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <div className="flex-1" />
          
          <Button variant="outline" data-testid="button-auto-schedule">
            <Calendar className="w-4 h-4 mr-2" />
            Auto Schedule
          </Button>
        </div>
      </GlassCard>

      {/* Match Tabs */}
      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All Matches</TabsTrigger>
          <TabsTrigger value="PENDING">Pending ({stats.pending})</TabsTrigger>
          <TabsTrigger value="SCHEDULED">Scheduled ({stats.scheduled})</TabsTrigger>
          <TabsTrigger value="LIVE">Live ({stats.live})</TabsTrigger>
          <TabsTrigger value="REPORTED">Reported ({stats.reported})</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <MatchList 
            matches={filteredMatches} 
            teams={teams} 
            onReportScore={handleScoreReport}
            onUpdateMatch={handleMatchUpdate}
          />
        </TabsContent>

        {['PENDING', 'SCHEDULED', 'LIVE', 'REPORTED'].map(status => (
          <TabsContent key={status} value={status}>
            <MatchList 
              matches={groupedMatches[status] || []} 
              teams={teams} 
              onReportScore={handleScoreReport}
              onUpdateMatch={handleMatchUpdate}
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Score Report Modal */}
      <Dialog open={showScoreModal} onOpenChange={setShowScoreModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Report Match Score</DialogTitle>
          </DialogHeader>
          {selectedMatch && (
            <ScoreReportModal 
              matchId={selectedMatch}
              onClose={() => setShowScoreModal(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface MatchListProps {
  matches: Match[];
  teams: Team[];
  onReportScore: (matchId: string) => void;
  onUpdateMatch: (matchId: string, data: Partial<Match>) => void;
}

function MatchList({ matches, teams, onReportScore, onUpdateMatch }: MatchListProps) {
  if (matches.length === 0) {
    return (
      <GlassCard className="p-6">
        <div className="text-center py-16">
          <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-display font-bold text-xl mb-2">No Matches Found</h3>
          <p className="text-muted-foreground">
            No matches match the current filter criteria.
          </p>
        </div>
      </GlassCard>
    );
  }

  return (
    <div className="grid gap-6">
      {matches.map((match) => (
        <MatchCard
          key={match.id}
          match={match}
          teams={teams}
          showSchedule
          onReportScore={onReportScore}
          isOrganizer
        />
      ))}
    </div>
  );
}
