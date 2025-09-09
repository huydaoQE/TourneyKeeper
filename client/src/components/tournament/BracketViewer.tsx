import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, Users, Calendar } from "lucide-react";
import type { Match, Team, Participant } from "@shared/schema";

interface BracketData {
  tournament: any;
  divisions: any[];
  matches: Match[];
  participants: Participant[];
}

interface BracketViewerProps {
  data: BracketData;
  teams: Team[];
}

export function BracketViewer({ data, teams }: BracketViewerProps) {
  const { tournament, matches, participants } = data;

  const getTeamName = (participantId?: string | null) => {
    if (!participantId) return 'TBD';
    const participant = participants.find(p => p.id === participantId);
    if (!participant) return 'TBD';
    const team = teams.find(t => t.id === participant.teamId);
    return team?.name || 'Unknown Team';
  };

  const getMatchStatusColor = (status: string) => {
    switch (status) {
      case 'LIVE': return 'bg-accent text-accent-foreground';
      case 'FINAL': return 'bg-primary text-primary-foreground';
      case 'REPORTED': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (tournament.formatType === 'PLAYOFF') {
    return <PlayoffBracket matches={matches} getTeamName={getTeamName} getMatchStatusColor={getMatchStatusColor} />;
  }

  if (tournament.formatType === 'GROUP') {
    return <GroupBracket matches={matches} participants={participants} teams={teams} />;
  }

  if (tournament.formatType === 'SWISS') {
    return <SwissBracket matches={matches} participants={participants} teams={teams} />;
  }

  return (
    <GlassCard>
      <div className="text-center py-16">
        <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-display font-bold text-xl mb-2">Bracket Not Available</h3>
        <p className="text-muted-foreground">This tournament format is not yet supported for bracket display.</p>
      </div>
    </GlassCard>
  );
}

interface PlayoffBracketProps {
  matches: Match[];
  getTeamName: (participantId?: string | null) => string;
  getMatchStatusColor: (status: string) => string;
}

function PlayoffBracket({ matches, getTeamName, getMatchStatusColor }: PlayoffBracketProps) {
  const rounds = Array.from(new Set(matches.map(m => m.round))).sort((a, b) => a - b);
  
  return (
    <GlassCard>
      <h3 className="font-display font-bold text-2xl mb-6">Tournament Bracket</h3>
      <div className="overflow-x-auto">
        <div className="flex space-x-8 min-w-max">
          {rounds.map(round => (
            <div key={round} className="flex flex-col space-y-4 min-w-[300px]">
              <h4 className="font-display font-semibold text-lg text-center mb-4">
                {round === Math.max(...rounds) ? 'Final' : 
                 round === Math.max(...rounds) - 1 ? 'Semi-Final' :
                 round === Math.max(...rounds) - 2 ? 'Quarter-Final' :
                 `Round ${round}`}
              </h4>
              
              {matches
                .filter(m => m.round === round)
                .map(match => (
                  <GlassCard key={match.id} className="p-4" data-testid={`match-card-${match.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <Badge className={getMatchStatusColor(match.status)}>
                        {match.status}
                      </Badge>
                      {match.scheduledAt && (
                        <span className="text-xs text-muted-foreground">
                          {new Date(match.scheduledAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 rounded bg-muted/50">
                        <span className="font-semibold">{getTeamName(match.homeParticipantId)}</span>
                        <span className="font-bold">
                          {match.resultJson ? (match.resultJson as any)?.score?.home || '-' : '-'}
                        </span>
                      </div>
                      
                      <div className="text-center text-xs text-muted-foreground">vs</div>
                      
                      <div className="flex items-center justify-between p-2 rounded bg-muted/50">
                        <span className="font-semibold">{getTeamName(match.awayParticipantId)}</span>
                        <span className="font-bold">
                          {match.resultJson ? (match.resultJson as any)?.score?.away || '-' : '-'}
                        </span>
                      </div>
                    </div>
                    
                    {match.venue && (
                      <div className="mt-2 pt-2 border-t border-border text-xs text-muted-foreground text-center">
                        📍 {match.venue}
                      </div>
                    )}
                  </GlassCard>
                ))}
            </div>
          ))}
        </div>
      </div>
    </GlassCard>
  );
}

interface GroupBracketProps {
  matches: Match[];
  participants: Participant[];
  teams: Team[];
}

function GroupBracket({ matches, participants, teams }: GroupBracketProps) {
  // Group standings calculation
  const standings = participants.map(participant => {
    const team = teams.find(t => t.id === participant.teamId);
    const participantMatches = matches.filter(m => 
      m.homeParticipantId === participant.id || m.awayParticipantId === participant.id
    );
    
    let wins = 0, draws = 0, losses = 0, goalsFor = 0, goalsAgainst = 0;
    
    participantMatches.forEach(match => {
      if (match.status === 'FINAL' && match.resultJson) {
        const result = match.resultJson as any;
        const isHome = match.homeParticipantId === participant.id;
        const myScore = isHome ? result.score?.home || 0 : result.score?.away || 0;
        const opponentScore = isHome ? result.score?.away || 0 : result.score?.home || 0;
        
        goalsFor += myScore;
        goalsAgainst += opponentScore;
        
        if (myScore > opponentScore) wins++;
        else if (myScore === opponentScore) draws++;
        else losses++;
      }
    });
    
    const points = wins * 3 + draws;
    const goalDifference = goalsFor - goalsAgainst;
    
    return {
      participant,
      team,
      wins,
      draws,
      losses,
      goalsFor,
      goalsAgainst,
      goalDifference,
      points,
      matchesPlayed: wins + draws + losses
    };
  }).sort((a, b) => {
    if (a.points !== b.points) return b.points - a.points;
    if (a.goalDifference !== b.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  });

  return (
    <div className="space-y-8">
      {/* Group Table */}
      <GlassCard>
        <h3 className="font-display font-bold text-2xl mb-6">Group Standings</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-4">Pos</th>
                <th className="text-left py-2 px-4">Team</th>
                <th className="text-center py-2 px-4">MP</th>
                <th className="text-center py-2 px-4">W</th>
                <th className="text-center py-2 px-4">D</th>
                <th className="text-center py-2 px-4">L</th>
                <th className="text-center py-2 px-4">GF</th>
                <th className="text-center py-2 px-4">GA</th>
                <th className="text-center py-2 px-4">GD</th>
                <th className="text-center py-2 px-4 font-bold">Pts</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((standing, index) => (
                <tr key={standing.participant.id} className="border-b border-border/50">
                  <td className="py-2 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold">{index + 1}</span>
                      {index < 2 && (
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                        <Trophy className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-semibold">{standing.team?.name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="text-center py-2 px-4">{standing.matchesPlayed}</td>
                  <td className="text-center py-2 px-4 text-primary">{standing.wins}</td>
                  <td className="text-center py-2 px-4 text-muted-foreground">{standing.draws}</td>
                  <td className="text-center py-2 px-4 text-accent">{standing.losses}</td>
                  <td className="text-center py-2 px-4">{standing.goalsFor}</td>
                  <td className="text-center py-2 px-4">{standing.goalsAgainst}</td>
                  <td className="text-center py-2 px-4">
                    <span className={standing.goalDifference >= 0 ? 'text-primary' : 'text-accent'}>
                      {standing.goalDifference > 0 ? '+' : ''}{standing.goalDifference}
                    </span>
                  </td>
                  <td className="text-center py-2 px-4 font-bold text-lg">{standing.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Recent Matches */}
      <GlassCard>
        <h3 className="font-display font-bold text-2xl mb-6">Recent Matches</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.slice(0, 6).map(match => (
            <div key={match.id} className="glass-card p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <Badge className="text-xs">
                  {match.status}
                </Badge>
                {match.scheduledAt && (
                  <span className="text-xs text-muted-foreground">
                    {new Date(match.scheduledAt).toLocaleDateString()}
                  </span>
                )}
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-4">
                  <span className="font-semibold">
                    {teams.find(t => t.id === participants.find(p => p.id === match.homeParticipantId)?.teamId)?.name || 'TBD'}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold">
                      {match.resultJson ? (match.resultJson as any)?.score?.home || '-' : '-'}
                    </span>
                    <span className="text-muted-foreground">-</span>
                    <span className="font-bold">
                      {match.resultJson ? (match.resultJson as any)?.score?.away || '-' : '-'}
                    </span>
                  </div>
                  <span className="font-semibold">
                    {teams.find(t => t.id === participants.find(p => p.id === match.awayParticipantId)?.teamId)?.name || 'TBD'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

interface SwissBracketProps {
  matches: Match[];
  participants: Participant[];
  teams: Team[];
}

function SwissBracket({ matches, participants, teams }: SwissBracketProps) {
  const rounds = Array.from(new Set(matches.map(m => m.round))).sort((a, b) => a - b);
  const maxRound = Math.max(...rounds);
  
  // Calculate Swiss standings
  const standings = participants.map(participant => {
    const team = teams.find(t => t.id === participant.teamId);
    const participantMatches = matches.filter(m => 
      m.homeParticipantId === participant.id || m.awayParticipantId === participant.id
    );
    
    let points = 0;
    let buchholz = 0; // Sum of opponent scores
    
    participantMatches.forEach(match => {
      if (match.status === 'FINAL' && match.resultJson) {
        const result = match.resultJson as any;
        const isHome = match.homeParticipantId === participant.id;
        const myScore = isHome ? result.score?.home || 0 : result.score?.away || 0;
        const opponentScore = isHome ? result.score?.away || 0 : result.score?.home || 0;
        
        if (myScore > opponentScore) points += 3;
        else if (myScore === opponentScore) points += 1;
        
        // Add opponent's total points to Buchholz score (simplified)
        buchholz += opponentScore;
      }
    });
    
    return {
      participant,
      team,
      points,
      buchholz,
      matchesPlayed: participantMatches.filter(m => m.status === 'FINAL').length
    };
  }).sort((a, b) => {
    if (a.points !== b.points) return b.points - a.points;
    return b.buchholz - a.buchholz;
  });

  return (
    <div className="space-y-8">
      {/* Swiss Standings */}
      <GlassCard>
        <h3 className="font-display font-bold text-2xl mb-6">Swiss Standings</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-4">Rank</th>
                <th className="text-left py-2 px-4">Team</th>
                <th className="text-center py-2 px-4">Rounds</th>
                <th className="text-center py-2 px-4">Points</th>
                <th className="text-center py-2 px-4">Buchholz</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((standing, index) => (
                <tr key={standing.participant.id} className="border-b border-border/50">
                  <td className="py-2 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold">{index + 1}</span>
                      {index === 0 && (
                        <Trophy className="w-4 h-4 text-primary" />
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-semibold">{standing.team?.name || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="text-center py-2 px-4">{standing.matchesPlayed}/{maxRound}</td>
                  <td className="text-center py-2 px-4 font-bold text-primary">{standing.points}</td>
                  <td className="text-center py-2 px-4 text-muted-foreground">{standing.buchholz}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Round-by-Round Results */}
      <GlassCard>
        <h3 className="font-display font-bold text-2xl mb-6">Round Results</h3>
        <div className="space-y-6">
          {rounds.map(round => (
            <div key={round}>
              <h4 className="font-display font-semibold text-lg mb-4">Round {round}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {matches
                  .filter(m => m.round === round)
                  .map(match => (
                    <div key={match.id} className="glass-card p-4 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Badge className="text-xs">
                          {match.status}
                        </Badge>
                        {match.scheduledAt && (
                          <span className="text-xs text-muted-foreground">
                            {new Date(match.scheduledAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center space-x-4">
                          <span className="font-semibold">
                            {teams.find(t => t.id === participants.find(p => p.id === match.homeParticipantId)?.teamId)?.name || 'TBD'}
                          </span>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold">
                              {match.resultJson ? (match.resultJson as any)?.score?.home || '-' : '-'}
                            </span>
                            <span className="text-muted-foreground">-</span>
                            <span className="font-bold">
                              {match.resultJson ? (match.resultJson as any)?.score?.away || '-' : '-'}
                            </span>
                          </div>
                          <span className="font-semibold">
                            {teams.find(t => t.id === participants.find(p => p.id === match.awayParticipantId)?.teamId)?.name || 'TBD'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
