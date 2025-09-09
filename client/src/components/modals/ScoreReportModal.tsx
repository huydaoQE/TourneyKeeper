import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X, Trophy, Clock } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { matchScoreSchema, type MatchScoreForm } from "@/lib/validations";
import type { Match, Team } from "@shared/schema";

interface ScoreReportModalProps {
  matchId: string;
  onClose: () => void;
}

export function ScoreReportModal({ matchId, onClose }: ScoreReportModalProps) {
  const { toast } = useToast();
  const [events, setEvents] = useState<any[]>([]);

  const { data: match, isLoading } = useQuery<Match>({
    queryKey: ["/api/v1/matches", matchId],
    enabled: !!matchId
  });

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["/api/v1/teams"]
  });

  const reportScoreMutation = useMutation({
    mutationFn: (data: { score: any; events: any[] }) =>
      api.matches.reportScore(matchId, data.score, data.events),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/v1/matches"] });
      queryClient.invalidateQueries({ queryKey: ["/api/v1/tournaments"] });
      toast({
        title: "Score Reported",
        description: "Match score has been reported successfully."
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to report match score.",
        variant: "destructive"
      });
    }
  });

  const form = useForm<MatchScoreForm>({
    resolver: zodResolver(matchScoreSchema),
    defaultValues: {
      homeScore: 0,
      awayScore: 0,
      events: []
    }
  });

  if (isLoading || !match) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading match details...</p>
      </div>
    );
  }

  const homeTeam = teams.find(t => t.id === match.homeParticipantId);
  const awayTeam = teams.find(t => t.id === match.awayParticipantId);

  const handleSubmit = (data: MatchScoreForm) => {
    const score = {
      home: data.homeScore,
      away: data.awayScore
    };
    
    reportScoreMutation.mutate({
      score,
      events: [...data.events, ...events]
    });
  };

  const addEvent = () => {
    setEvents([...events, {
      minute: 0,
      kind: 'goal',
      player: '',
      participantId: match.homeParticipantId
    }]);
  };

  const removeEvent = (index: number) => {
    setEvents(events.filter((_, i) => i !== index));
  };

  const updateEvent = (index: number, field: string, value: any) => {
    const updatedEvents = [...events];
    updatedEvents[index] = { ...updatedEvents[index], [field]: value };
    setEvents(updatedEvents);
  };

  const eventTypes = [
    'goal', 'assist', 'yellow_card', 'red_card', 'substitution',
    'point', 'foul', 'timeout', 'kill', 'death', 'tower', 'objective'
  ];

  return (
    <div className="space-y-6 max-h-[70vh] overflow-y-auto">
      {/* Match Info */}
      <div className="text-center p-4 bg-muted/50 rounded-lg">
        <h3 className="font-display font-bold text-lg mb-2">
          {homeTeam?.name || 'Team 1'} vs {awayTeam?.name || 'Team 2'}
        </h3>
        <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
          <span>Round {match.round}</span>
          <Badge variant="outline">{match.status}</Badge>
          {match.bestOf > 1 && (
            <span>Best of {match.bestOf}</span>
          )}
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Score Input */}
          <div className="grid grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="homeScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2">
                    <Trophy className="w-4 h-4" />
                    <span>{homeTeam?.name || 'Home'} Score</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      placeholder="0"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      data-testid="input-home-score"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="awayScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2">
                    <Trophy className="w-4 h-4" />
                    <span>{awayTeam?.name || 'Away'} Score</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      placeholder="0"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      data-testid="input-away-score"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Events Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold">Match Events (Optional)</h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addEvent}
                data-testid="button-add-event"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Event
              </Button>
            </div>

            {events.length > 0 && (
              <div className="space-y-3">
                {events.map((event, index) => (
                  <div key={index} className="p-3 border border-border rounded-lg">
                    <div className="grid grid-cols-4 gap-3 items-center">
                      <div>
                        <label className="text-sm font-medium">Time</label>
                        <div className="flex items-center space-x-1">
                          <Input
                            type="number"
                            min="0"
                            placeholder="90"
                            value={event.minute}
                            onChange={(e) => updateEvent(index, 'minute', parseInt(e.target.value) || 0)}
                            className="text-sm"
                          />
                          <Clock className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Event</label>
                        <Select
                          value={event.kind}
                          onValueChange={(value) => updateEvent(index, 'kind', value)}
                        >
                          <SelectTrigger className="text-sm">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {eventTypes.map(type => (
                              <SelectItem key={type} value={type}>
                                {type.replace('_', ' ').toUpperCase()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Player</label>
                        <Input
                          placeholder="Player name"
                          value={event.player}
                          onChange={(e) => updateEvent(index, 'player', e.target.value)}
                          className="text-sm"
                        />
                      </div>

                      <div className="flex items-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeEvent(index)}
                          className="text-destructive hover:text-destructive"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-testid="button-cancel-score-report"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={reportScoreMutation.isPending}
              className="bg-gradient-to-r from-primary to-secondary text-primary-foreground"
              data-testid="button-submit-score-report"
            >
              {reportScoreMutation.isPending ? "Reporting..." : "Report Score"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
