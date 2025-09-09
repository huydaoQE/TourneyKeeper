import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Calendar, MapPin, Clock, Trophy, Users } from "lucide-react";
import type { Match, Team } from "@shared/schema";

interface MatchCardProps {
  match: Match;
  teams: Team[];
  showSchedule?: boolean;
  onReportScore?: (matchId: string) => void;
  isOrganizer?: boolean;
}

export function MatchCard({ 
  match, 
  teams, 
  showSchedule = false, 
  onReportScore,
  isOrganizer = false 
}: MatchCardProps) {
  const getTeamById = (participantId?: string | null) => {
    if (!participantId) return null;
    // This is a simplified lookup - in a real app you'd need to resolve participant -> team
    return teams.find(team => team.id === participantId) || null;
  };

  const homeTeam = getTeamById(match.homeParticipantId);
  const awayTeam = getTeamById(match.awayParticipantId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'LIVE': return 'bg-accent text-accent-foreground animate-pulse';
      case 'FINAL': return 'bg-primary text-primary-foreground';
      case 'REPORTED': return 'bg-secondary text-secondary-foreground';
      case 'SCHEDULED': return 'bg-blue-500 text-white';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Pending';
      case 'SCHEDULED': return 'Scheduled';
      case 'LIVE': return 'LIVE';
      case 'REPORTED': return 'Reported';
      case 'VERIFIED': return 'Verified';
      case 'FINAL': return 'Final';
      case 'FORFEIT': return 'Forfeit';
      default: return status;
    }
  };

  const score = match.resultJson as any;
  const hasScore = score && typeof score.score === 'object';

  return (
    <GlassCard 
      className="p-4 hover:neon-glow transition-all duration-300"
      data-testid={`match-card-${match.id}`}
    >
      {/* Match Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <Badge className={getStatusColor(match.status)}>
            {getStatusLabel(match.status)}
          </Badge>
          <span className="text-sm text-muted-foreground">
            Round {match.round}
          </span>
          {match.bestOf > 1 && (
            <span className="text-sm text-muted-foreground">
              BO{match.bestOf}
            </span>
          )}
        </div>
        
        {isOrganizer && match.status === 'SCHEDULED' && onReportScore && (
          <Button 
            size="sm" 
            onClick={() => onReportScore(match.id)}
            data-testid={`button-report-score-${match.id}`}
          >
            Report Score
          </Button>
        )}
      </div>

      {/* Teams and Score */}
      <div className="space-y-3">
        {/* Home Team */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <div className="flex items-center space-x-3">
            <Avatar className="w-8 h-8">
              <AvatarImage src={homeTeam?.logoUrl} alt={homeTeam?.name} />
              <AvatarFallback>
                {homeTeam ? (
                  homeTeam.tag || homeTeam.name.charAt(0)
                ) : (
                  <Users className="w-4 h-4" />
                )}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{homeTeam?.name || 'TBD'}</p>
              {homeTeam?.tag && (
                <p className="text-xs text-muted-foreground">{homeTeam.tag}</p>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="text-xl font-bold">
              {hasScore ? score.score.home : '-'}
            </span>
          </div>
        </div>

        {/* VS Divider */}
        <div className="text-center">
          <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
            VS
          </span>
        </div>

        {/* Away Team */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
          <div className="flex items-center space-x-3">
            <Avatar className="w-8 h-8">
              <AvatarImage src={awayTeam?.logoUrl} alt={awayTeam?.name} />
              <AvatarFallback>
                {awayTeam ? (
                  awayTeam.tag || awayTeam.name.charAt(0)
                ) : (
                  <Users className="w-4 h-4" />
                )}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{awayTeam?.name || 'TBD'}</p>
              {awayTeam?.tag && (
                <p className="text-xs text-muted-foreground">{awayTeam.tag}</p>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="text-xl font-bold">
              {hasScore ? score.score.away : '-'}
            </span>
          </div>
        </div>
      </div>

      {/* Match Details */}
      {(showSchedule || match.scheduledAt || match.venue) && (
        <div className="mt-4 pt-4 border-t border-border space-y-2">
          {match.scheduledAt && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Calendar className="w-4 h-4 mr-2" />
              <span>{new Date(match.scheduledAt).toLocaleDateString()}</span>
              <Clock className="w-4 h-4 ml-4 mr-2" />
              <span>{new Date(match.scheduledAt).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}</span>
            </div>
          )}
          
          {match.venue && (
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mr-2" />
              <span>{match.venue}</span>
            </div>
          )}
        </div>
      )}

      {/* Match Events */}
      {score && score.events && score.events.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <h5 className="font-semibold text-sm mb-2">Match Events</h5>
          <div className="space-y-1 max-h-24 overflow-y-auto">
            {score.events.slice(0, 3).map((event: any, index: number) => (
              <div key={index} className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {event.minute && `${event.minute}'`} {event.kind}
                </span>
                <span className="font-medium">
                  {event.player || 'Unknown Player'}
                </span>
              </div>
            ))}
            {score.events.length > 3 && (
              <div className="text-xs text-muted-foreground text-center">
                +{score.events.length - 3} more events
              </div>
            )}
          </div>
        </div>
      )}

      {/* Winner Indicator */}
      {match.status === 'FINAL' && hasScore && (
        <div className="mt-4 pt-4 border-t border-border">
          {score.score.home > score.score.away ? (
            <div className="flex items-center justify-center text-primary">
              <Trophy className="w-4 h-4 mr-2" />
              <span className="font-semibold">{homeTeam?.name || 'Home'} Wins!</span>
            </div>
          ) : score.score.away > score.score.home ? (
            <div className="flex items-center justify-center text-primary">
              <Trophy className="w-4 h-4 mr-2" />
              <span className="font-semibold">{awayTeam?.name || 'Away'} Wins!</span>
            </div>
          ) : (
            <div className="flex items-center justify-center text-muted-foreground">
              <span className="font-semibold">Draw</span>
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}
