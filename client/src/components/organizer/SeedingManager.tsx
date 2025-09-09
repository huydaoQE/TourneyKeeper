import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { 
  Shuffle, 
  Trophy, 
  GripVertical, 
  RotateCcw, 
  Save,
  Users,
  Hash
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Participant, Team, Tournament } from "@shared/schema";

interface SeedingManagerProps {
  tournamentId: string;
}

export function SeedingManager({ tournamentId }: SeedingManagerProps) {
  const { toast } = useToast();
  const [isDirty, setIsDirty] = useState(false);
  const [localParticipants, setLocalParticipants] = useState<Participant[]>([]);

  const { data: tournament } = useQuery<Tournament>({
    queryKey: ["/api/v1/tournaments", tournamentId],
    enabled: !!tournamentId
  });

  const { data: participants = [], isLoading } = useQuery<Participant[]>({
    queryKey: ["/api/v1/tournaments", tournamentId, "participants"],
    enabled: !!tournamentId,
    onSuccess: (data) => {
      if (!isDirty) {
        setLocalParticipants([...data].sort((a, b) => (a.seed || 999) - (b.seed || 999)));
      }
    }
  });

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["/api/v1/teams"]
  });

  const saveSeeding = useMutation({
    mutationFn: async (seededParticipants: Participant[]) => {
      // Update each participant with their new seed
      const updates = seededParticipants.map((participant, index) => 
        fetch(`/api/v1/participants/${participant.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ seed: index + 1 })
        })
      );
      await Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/v1/tournaments", tournamentId, "participants"] 
      });
      setIsDirty(false);
      toast({
        title: "Seeding Saved",
        description: "Tournament seeding has been updated."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save seeding changes.",
        variant: "destructive"
      });
    }
  });

  const generateBracket = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/v1/tournaments/${tournamentId}/seed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: 'auto' })
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/v1/tournaments", tournamentId] 
      });
      toast({
        title: "Bracket Generated",
        description: "Tournament bracket has been generated."
      });
    }
  });

  const getTeamById = (teamId: string) => {
    return teams.find(team => team.id === teamId);
  };

  const handleRandomSeeding = () => {
    const shuffled = [...localParticipants].sort(() => Math.random() - 0.5);
    setLocalParticipants(shuffled);
    setIsDirty(true);
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(localParticipants);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setLocalParticipants(items);
    setIsDirty(true);
  };

  const handleSave = () => {
    saveSeeding.mutate(localParticipants);
  };

  const handleReset = () => {
    setLocalParticipants([...participants].sort((a, b) => (a.seed || 999) - (b.seed || 999)));
    setIsDirty(false);
  };

  if (isLoading) {
    return (
      <GlassCard className="p-6">
        <div className="text-center py-16">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading participants...</p>
        </div>
      </GlassCard>
    );
  }

  if (participants.length === 0) {
    return (
      <GlassCard className="p-6">
        <div className="text-center py-16">
          <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-display font-bold text-xl mb-2">No Participants to Seed</h3>
          <p className="text-muted-foreground">
            Add participants to your tournament before setting up seeding.
          </p>
        </div>
      </GlassCard>
    );
  }

  const approvedParticipants = localParticipants.filter(p => p.approvedAt);

  // Render different views based on tournament format
  const renderBranchView = () => (
    <GlassCard className="p-6">
      <h4 className="font-display font-semibold text-lg mb-4 flex items-center">
        <Trophy className="w-5 h-5 mr-2" />
        Tournament Bracket Preview
      </h4>
      
      <div className="space-y-4">
        {/* First Round Matchups */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {approvedParticipants.reduce((pairs: Participant[][], current, index) => {
            if (index % 2 === 0) {
              const opponent = approvedParticipants[index + 1];
              if (opponent) {
                pairs.push([current, opponent]);
              } else {
                pairs.push([current]); // Bye
              }
            }
            return pairs;
          }, []).map((pair, matchIndex) => {
            const [participant1, participant2] = pair;
            const team1 = getTeamById(participant1.teamId);
            const team2 = participant2 ? getTeamById(participant2.teamId) : null;
            
            return (
              <div key={matchIndex} className="border rounded-lg p-4 bg-muted/20">
                <div className="text-center mb-3">
                  <span className="text-sm font-medium text-muted-foreground">
                    Match {matchIndex + 1}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center p-2 rounded bg-background border">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary text-white text-xs font-bold mr-3">
                      {localParticipants.indexOf(participant1) + 1}
                    </div>
                    <Avatar className="w-8 h-8 mr-3">
                      <AvatarImage src={team1?.logoUrl} alt={team1?.name} />
                      <AvatarFallback className="text-xs">
                        {team1?.tag || team1?.name?.charAt(0) || 'T'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium text-sm">{team1?.name || 'Unknown Team'}</span>
                  </div>
                  
                  <div className="text-center text-muted-foreground text-xs">vs</div>
                  
                  <div className={`flex items-center p-2 rounded border ${participant2 ? 'bg-background' : 'bg-muted/50'}`}>
                    {participant2 ? (
                      <>
                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary text-white text-xs font-bold mr-3">
                          {localParticipants.indexOf(participant2) + 1}
                        </div>
                        <Avatar className="w-8 h-8 mr-3">
                          <AvatarImage src={team2?.logoUrl} alt={team2?.name} />
                          <AvatarFallback className="text-xs">
                            {team2?.tag || team2?.name?.charAt(0) || 'T'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">{team2?.name || 'Unknown Team'}</span>
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground italic ml-3">Bye (Advances automatically)</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {approvedParticipants.length > 2 && (
          <div className="text-center py-4">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 text-primary text-sm">
              <Trophy className="w-4 h-4 mr-2" />
              Winners advance to next round
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );

  const renderTableView = () => (
    <GlassCard className="p-6">
      <h4 className="font-display font-semibold text-lg mb-4 flex items-center">
        <Users className="w-5 h-5 mr-2" />
        Group Standings Preview
      </h4>
      
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3 px-2 font-semibold text-sm">Pos</th>
              <th className="text-left py-3 px-4 font-semibold text-sm">Team</th>
              <th className="text-center py-3 px-2 font-semibold text-sm">Played</th>
              <th className="text-center py-3 px-2 font-semibold text-sm">Won</th>
              <th className="text-center py-3 px-2 font-semibold text-sm">Lost</th>
              <th className="text-center py-3 px-2 font-semibold text-sm">Points</th>
            </tr>
          </thead>
          <tbody>
            {approvedParticipants.map((participant, index) => {
              const team = getTeamById(participant.teamId);
              return (
                <tr key={participant.id} className={`border-b hover:bg-muted/30 transition-colors ${
                  index < 4 ? 'bg-primary/5' : ''
                }`}>
                  <td className="py-3 px-2">
                    <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary text-white text-xs font-bold">
                      {index + 1}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center">
                      <Avatar className="w-8 h-8 mr-3">
                        <AvatarImage src={team?.logoUrl} alt={team?.name} />
                        <AvatarFallback className="text-xs">
                          {team?.tag || team?.name?.charAt(0) || 'T'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-sm">{team?.name || 'Unknown Team'}</div>
                        {team?.tag && (
                          <div className="text-xs text-primary">{team.tag}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-center text-sm text-muted-foreground">0</td>
                  <td className="py-3 px-2 text-center text-sm text-muted-foreground">0</td>
                  <td className="py-3 px-2 text-center text-sm text-muted-foreground">0</td>
                  <td className="py-3 px-2 text-center text-sm font-semibold">0</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      {approvedParticipants.length > 0 && (
        <div className="mt-4 text-sm text-muted-foreground text-center">
          Each team will play against every other team in the group
        </div>
      )}
    </GlassCard>
  );

  const renderManualSeedingList = () => (
    <GlassCard className="p-6">
      <h4 className="font-display font-semibold text-lg mb-4">Drag to Reorder</h4>
      
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="seeding-list">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-3"
            >
              {localParticipants.map((participant, index) => {
                const team = getTeamById(participant.teamId);
                const isApproved = !!participant.approvedAt;
                
                return (
                  <Draggable
                    key={participant.id}
                    draggableId={participant.id}
                    index={index}
                    isDragDisabled={!isApproved}
                  >
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        className={`flex items-center p-4 rounded-lg border transition-all duration-200 ${
                          snapshot.isDragging
                            ? 'border-primary bg-primary/10 neon-glow'
                            : isApproved
                            ? 'border-border bg-card hover:bg-muted/50 cursor-move'
                            : 'border-muted bg-muted/30 opacity-60'
                        }`}
                        data-testid={`seeding-item-${participant.id}`}
                      >
                        <div
                          {...provided.dragHandleProps}
                          className={`mr-4 ${isApproved ? 'text-muted-foreground hover:text-foreground' : 'text-muted'}`}
                        >
                          <GripVertical className="w-5 h-5" />
                        </div>
                        
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary text-white font-bold mr-4">
                          {index + 1}
                        </div>
                        
                        <Avatar className="w-12 h-12 mr-4">
                          <AvatarImage src={team?.logoUrl} alt={team?.name} />
                          <AvatarFallback>
                            {team?.tag || team?.name?.charAt(0) || 'T'}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <h5 className="font-semibold">{team?.name || 'Unknown Team'}</h5>
                          <div className="flex items-center space-x-2">
                            {team?.tag && (
                              <span className="text-sm text-primary">{team.tag}</span>
                            )}
                            {!isApproved && (
                              <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-600">
                                Pending Approval
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Hash className="w-4 h-4 mr-1" />
                            Seed {index + 1}
                          </div>
                        </div>
                      </div>
                    )}
                  </Draggable>
                );
              })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </GlassCard>
  );

  return (
    <div className="space-y-6">
      {/* Controls */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-xl mb-2">Tournament Seeding</h3>
            <p className="text-muted-foreground">
              Arrange participants to determine tournament bracket positions
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline">
              {approvedParticipants.length} Approved Teams
            </Badge>
            {isDirty && (
              <Badge variant="secondary">
                Unsaved Changes
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            onClick={handleRandomSeeding}
            variant="outline"
            data-testid="button-random-seeding"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Random Seeding
          </Button>
          
          <Button
            onClick={handleReset}
            variant="outline"
            disabled={!isDirty}
            data-testid="button-reset-seeding"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          
          <Button
            onClick={handleSave}
            disabled={!isDirty || saveSeeding.isPending}
            data-testid="button-save-seeding"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveSeeding.isPending ? "Saving..." : "Save Seeding"}
          </Button>
          
          <Button
            onClick={() => generateBracket.mutate()}
            className="bg-gradient-to-r from-primary to-secondary text-primary-foreground"
            disabled={generateBracket.isPending || participants.length < 2}
            data-testid="button-generate-bracket"
          >
            <Trophy className="w-4 h-4 mr-2" />
            {generateBracket.isPending ? "Generating..." : "Generate Bracket"}
          </Button>
        </div>
      </GlassCard>

      {/* Format-specific views */}
      {tournament?.formatType === 'GROUP' ? renderTableView() : renderBranchView()}
      
      {/* Manual seeding interface */}
      {renderManualSeedingList()}

      {/* Seeding Info */}
      <GlassCard className="p-6">
        <h4 className="font-display font-semibold text-lg mb-4">Seeding Information</h4>
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total Participants</span>
            <span className="font-semibold">{localParticipants.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Approved Participants</span>
            <span className="font-semibold text-primary">{approvedParticipants.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Pending Approval</span>
            <span className="font-semibold text-yellow-600">
              {localParticipants.length - approvedParticipants.length}
            </span>
          </div>
        </div>
        
        <div className="mt-4 p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground">
            <strong>Note:</strong> Only approved participants will be included in the tournament bracket. 
            Pending participants are shown but cannot be seeded until approved.
          </p>
        </div>
      </GlassCard>
    </div>
  );
}
