import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams } from 'wouter';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  Trophy, 
  ArrowUp, 
  ArrowDown, 
  Shuffle, 
  Save, 
  RotateCcw,
  Plus 
} from 'lucide-react';

interface Participant {
  id: string;
  tournamentId: string;
  teamId: string;
  seed: number | null;
  approvedAt: Date | null;
  divisionId: string | null;
}

interface Team {
  id: string;
  name: string;
  tag: string;
  logoUrl?: string;
}

interface Tournament {
  id: string;
  formatType: string;
  name: string;
  organizerId: string;
}

export function SeedingManager() {
  const { tournamentId } = useParams() as { tournamentId: string };
  const { toast } = useToast();
  const [localParticipants, setLocalParticipants] = useState<Participant[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  const { data: participants = [], isLoading } = useQuery<Participant[]>({
    queryKey: ['/api/v1/tournaments', tournamentId, 'participants'],
    enabled: !!tournamentId,
  });

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ['/api/v1/teams'],
  });

  const { data: tournament, isLoading: tournamentLoading } = useQuery<Tournament>({
    queryKey: ['/api/v1/tournaments', tournamentId],
    enabled: !!tournamentId,
  });

  useEffect(() => {
    if (participants.length > 0) {
      setLocalParticipants([...participants].sort((a, b) => (a.seed || 999) - (b.seed || 999)));
    }
  }, [participants]);

  const getTeamById = (teamId: string): Team | undefined => {
    return teams.find((team: Team) => team.id === teamId);
  };

  const seedMutation = useMutation({
    mutationFn: async (seedingData: { participantIds: string[] }) => {
      return apiRequest('POST', `/api/v1/tournaments/${tournamentId}/seed`, seedingData);
    },
    onSuccess: () => {
      toast({
        title: "Seeding updated",
        description: "Tournament seeding has been saved successfully.",
      });
      setIsDirty(false);
      queryClient.invalidateQueries({
        queryKey: ['/api/v1/tournaments', tournamentId, 'participants']
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update seeding",
        variant: "destructive",
      });
    },
  });

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const newParticipants = Array.from(localParticipants);
    const [reorderedItem] = newParticipants.splice(result.source.index, 1);
    newParticipants.splice(result.destination.index, 0, reorderedItem);

    setLocalParticipants(newParticipants);
    setIsDirty(true);
  };

  const handleSlotDrop = (slotIndex: number, participantId: string) => {
    const participantIndex = localParticipants.findIndex(p => p.id === participantId);
    if (participantIndex === -1) return;

    const newParticipants = [...localParticipants];
    const [participant] = newParticipants.splice(participantIndex, 1);
    newParticipants.splice(slotIndex, 0, participant);
    
    setLocalParticipants(newParticipants);
    setIsDirty(true);
  };

  const handleRandomAssign = () => {
    const approvedParticipants = localParticipants.filter(p => p.approvedAt);
    const shuffled = [...approvedParticipants].sort(() => Math.random() - 0.5);
    const newOrder = [...localParticipants];
    
    shuffled.forEach((participant, index) => {
      const currentIndex = newOrder.findIndex(p => p.id === participant.id);
      if (currentIndex !== -1) {
        newOrder.splice(currentIndex, 1);
        newOrder.splice(index, 0, participant);
      }
    });
    
    setLocalParticipants(newOrder);
    setIsDirty(true);
  };

  const handleSave = () => {
    const approvedParticipants = localParticipants.filter(p => p.approvedAt);
    seedMutation.mutate({
      participantIds: approvedParticipants.map(p => p.id)
    });
  };

  const handleReset = () => {
    setLocalParticipants([...participants].sort((a, b) => (a.seed || 999) - (b.seed || 999)));
    setIsDirty(false);
  };

  const handleAddToSlot = (slotIndex: number) => {
    setSelectedSlot(slotIndex);
    setShowAddModal(true);
  };

  const handleSelectParticipant = (participantId: string) => {
    if (selectedSlot === null) return;
    
    // Move participant to the selected slot
    const participantIndex = localParticipants.findIndex(p => p.id === participantId);
    if (participantIndex === -1) return;

    const newParticipants = [...localParticipants];
    const [participant] = newParticipants.splice(participantIndex, 1);
    newParticipants.splice(selectedSlot, 0, participant);
    
    setLocalParticipants(newParticipants);
    setIsDirty(true);
    setShowAddModal(false);
    setSelectedSlot(null);
  };

  if (isLoading || tournamentLoading) {
    return (
      <GlassCard className="p-6">
        <div className="text-center py-16">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading tournament data...</p>
        </div>
      </GlassCard>
    );
  }

  // Always show bracket/table view, even with no participants

  // Show all participants in seeding, including pending ones
  const approvedParticipants = localParticipants;
  const availableParticipants = localParticipants;
  
  // Debug logging to see what formatType we're getting
  console.log('Tournament data:', tournament);
  console.log('formatType:', tournament?.formatType);
  
  const isPlayoffOrSwiss = tournament?.formatType === 'PLAYOFF' || tournament?.formatType === 'SWISS';
  console.log('isPlayoffOrSwiss:', isPlayoffOrSwiss);

  // Render different views based on tournament format
  const renderBranchView = () => {
    const totalSlots = Math.max(8, approvedParticipants.length > 0 ? Math.pow(2, Math.ceil(Math.log2(approvedParticipants.length))) : 8);
    const slots = Array.from({ length: totalSlots }, (_, i) => localParticipants[i] || null);
    
    // Calculate number of rounds needed
    const numRounds = Math.log2(totalSlots);
    const rounds = Array.from({ length: numRounds }, (_, i) => i + 1);

    // Create bracket structure
    const createBracketMatchups = () => {
      const matchups = [];
      
      // First round matchups
      for (let i = 0; i < totalSlots; i += 2) {
        matchups.push({
          round: 1,
          matchIndex: i / 2,
          participant1: slots[i],
          participant2: slots[i + 1],
          seed1: i + 1,
          seed2: i + 2
        });
      }
      
      return matchups;
    };

    const firstRoundMatchups = createBracketMatchups();

    const getRoundName = (round: number) => {
      if (round === numRounds) return 'Final';
      if (round === numRounds - 1) return 'Semi-Final';
      if (round === numRounds - 2) return 'Quarter-Final';
      return `Round ${round}`;
    };

    const renderSeedingSlot = (participant: any, seed: number, slotIndex: number) => (
      <DragDropContext
        key={`slot-${slotIndex}`}
        onDragEnd={(result) => {
          if (result.destination && result.source.droppableId === 'slot' && result.destination.droppableId === 'slot') {
            handleSlotDrop(slotIndex, result.draggableId);
          }
        }}
      >
        <Droppable droppableId="slot">
          {(provided, snapshot) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className={`min-h-[60px] p-3 border-2 rounded-lg transition-all ${
                snapshot.isDraggingOver
                  ? 'border-primary bg-primary/10'
                  : participant
                  ? 'border-solid border-border bg-card hover:bg-muted/30'
                  : 'border-dashed border-muted bg-muted/20'
              }`}
              data-testid={`bracket-slot-${slotIndex}`}
            >
              {participant ? (
                <Draggable draggableId={participant.id} index={0} isDragDisabled={!participant.approvedAt}>
                  {(provided, snapshot) => {
                    const team = getTeamById(participant.teamId);
                    const isApproved = !!participant.approvedAt;
                    
                    return (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`flex items-center space-x-2 ${
                          snapshot.isDragging ? 'opacity-50' : ''
                        } ${!isApproved ? 'opacity-60' : ''}`}
                      >
                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary text-white text-xs font-bold">
                          {seed}
                        </div>
                        <Avatar className="w-6 h-6">
                          <AvatarImage src={team?.logoUrl} alt={team?.name} />
                          <AvatarFallback className="text-xs">
                            {team?.tag || team?.name?.charAt(0) || 'T'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">{team?.name || 'Unknown Team'}</div>
                          {!isApproved && (
                            <div className="text-xs text-yellow-600">Pending</div>
                          )}
                        </div>
                      </div>
                    );
                  }}
                </Draggable>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <div className="text-sm font-bold mb-1">#{seed}</div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAddToSlot(slotIndex)}
                    className="text-xs h-6 px-2"
                    data-testid={`add-to-bracket-slot-${slotIndex}`}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add
                  </Button>
                </div>
              )}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    );

    return (
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h4 className="font-display font-semibold text-lg flex items-center">
            <Trophy className="w-5 h-5 mr-2" />
            Tournament Bracket - Seeding View
          </h4>
          <Button
            onClick={handleRandomAssign}
            variant="outline"
            size="sm"
            data-testid="button-random-assign-bracket"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Random Fill
          </Button>
        </div>
        
        <div className="overflow-x-auto">
          <div className="flex space-x-8 min-w-max">
            {/* First Round - Show all seeded participants */}
            <div className="flex flex-col space-y-4 min-w-[280px]">
              <h4 className="font-display font-semibold text-lg text-center mb-4">
                {getRoundName(1)}
              </h4>
              
              {firstRoundMatchups.map((matchup) => (
                <GlassCard key={matchup.matchIndex} className="p-4">
                  <div className="space-y-3">
                    {/* First participant */}
                    <div>
                      {renderSeedingSlot(matchup.participant1, matchup.seed1, matchup.seed1 - 1)}
                    </div>
                    
                    <div className="text-center text-xs text-muted-foreground font-semibold">
                      VS
                    </div>
                    
                    {/* Second participant */}
                    <div>
                      {renderSeedingSlot(matchup.participant2, matchup.seed2, matchup.seed2 - 1)}
                    </div>
                  </div>
                  
                  <div className="mt-3 pt-3 border-t border-border text-center">
                    <div className="text-xs text-muted-foreground">
                      Match {matchup.matchIndex + 1}
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>

            {/* Future Rounds - Show placeholder structure */}
            {rounds.slice(1).map((round) => {
              const matchesInRound = Math.pow(2, numRounds - round);
              
              return (
                <div key={round} className="flex flex-col space-y-4 min-w-[280px]">
                  <h4 className="font-display font-semibold text-lg text-center mb-4">
                    {getRoundName(round)}
                  </h4>
                  
                  {Array.from({ length: matchesInRound }, (_, i) => (
                    <GlassCard key={i} className="p-4 opacity-60">
                      <div className="space-y-3">
                        <div className="min-h-[60px] p-3 border-2 border-dashed border-muted bg-muted/10 rounded-lg flex items-center justify-center">
                          <span className="text-sm text-muted-foreground">Winner of Match {(i * 2) + 1}</span>
                        </div>
                        
                        <div className="text-center text-xs text-muted-foreground font-semibold">
                          VS
                        </div>
                        
                        <div className="min-h-[60px] p-3 border-2 border-dashed border-muted bg-muted/10 rounded-lg flex items-center justify-center">
                          <span className="text-sm text-muted-foreground">Winner of Match {(i * 2) + 2}</span>
                        </div>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t border-border text-center">
                        <div className="text-xs text-muted-foreground">
                          Match {i + 1}
                        </div>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 text-primary text-sm">
            <Trophy className="w-4 h-4 mr-2" />
            Drag teams to reorder seeding • Higher seeds get better bracket positions
          </div>
        </div>
      </GlassCard>
    );
  };

  const renderTableView = () => {
    const maxSlots = Math.max(8, localParticipants.length + 2);
    const slots = Array.from({ length: maxSlots }, (_, i) => localParticipants[i] || null);

    return (
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-display font-semibold text-lg flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Interactive Group Table
          </h4>
          <Button
            onClick={handleRandomAssign}
            variant="outline"
            size="sm"
            data-testid="button-random-assign-table"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Random Fill
          </Button>
        </div>
        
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
              {slots.map((participant, slotIndex) => {
                const team = participant ? getTeamById(participant.teamId) : null;
                const isApproved = participant ? !!participant.approvedAt : false;
                
                return (
                  <DragDropContext
                    key={slotIndex}
                    onDragEnd={(result) => {
                      if (result.destination && result.source.droppableId === 'table-slot' && result.destination.droppableId === 'table-slot') {
                        handleSlotDrop(slotIndex, result.draggableId);
                      }
                    }}
                  >
                    <Droppable droppableId="table-slot">
                      {(provided, snapshot) => (
                        <tr
                          {...provided.droppableProps}
                          ref={provided.innerRef}
                          className={`border-b transition-colors ${
                            snapshot.isDraggingOver
                              ? 'bg-primary/10'
                              : participant
                              ? `hover:bg-muted/30 ${slotIndex < 4 ? 'bg-primary/5' : ''}`
                              : 'bg-muted/10'
                          }`}
                          data-testid={`table-slot-${slotIndex}`}
                        >
                          <td className="py-3 px-2">
                            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gradient-to-br from-primary to-secondary text-white text-xs font-bold">
                              {slotIndex + 1}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {participant ? (
                              <Draggable draggableId={participant.id} index={0} isDragDisabled={!isApproved}>
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className={`flex items-center ${
                                      snapshot.isDragging ? 'opacity-50' : ''
                                    } ${!isApproved ? 'opacity-60' : 'cursor-move'}`}
                                  >
                                    <Avatar className="w-8 h-8 mr-3">
                                      <AvatarImage src={team?.logoUrl} alt={team?.name} />
                                      <AvatarFallback className="text-xs">
                                        {team?.tag || team?.name?.charAt(0) || 'T'}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div>
                                      <div className="font-medium text-sm">{team?.name || 'Unknown Team'}</div>
                                      <div className="flex items-center space-x-2">
                                        {team?.tag && (
                                          <div className="text-xs text-primary">{team.tag}</div>
                                        )}
                                        {!isApproved && (
                                          <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-600">
                                            Pending
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </Draggable>
                            ) : (
                              <div className="flex items-center justify-center text-muted-foreground p-2 border-2 border-dashed rounded">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleAddToSlot(slotIndex)}
                                  className="text-xs"
                                  data-testid={`add-to-table-slot-${slotIndex}`}
                                >
                                  <Plus className="w-3 h-3 mr-1" />
                                  Add Team
                                </Button>
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-2 text-center text-sm text-muted-foreground">0</td>
                          <td className="py-3 px-2 text-center text-sm text-muted-foreground">0</td>
                          <td className="py-3 px-2 text-center text-sm text-muted-foreground">0</td>
                          <td className="py-3 px-2 text-center text-sm font-semibold">0</td>
                          {provided.placeholder}
                        </tr>
                      )}
                    </Droppable>
                  </DragDropContext>
                );
              })}
            </tbody>
          </table>
        </div>
        
        <div className="mt-4 text-sm text-muted-foreground text-center">
          Each team will play against every other team in the group
        </div>
      </GlassCard>
    );
  };

  return (
    <div className="space-y-6">
      {/* Seeding Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-2xl">Tournament Seeding</h3>
          <p className="text-muted-foreground">
            Arrange participants by skill level. Higher seeds get better bracket positions.
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          {isDirty && (
            <Button
              onClick={handleReset}
              variant="outline"
              size="sm"
              data-testid="button-reset-seeding"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          )}
          <Button
            onClick={handleSave}
            disabled={!isDirty || seedMutation.isPending}
            size="sm"
            data-testid="button-save-seeding"
          >
            <Save className="w-4 h-4 mr-2" />
            {seedMutation.isPending ? 'Saving...' : 'Save Seeding'}
          </Button>
        </div>
      </div>

      {/* Interactive Bracket/Table View */}
      {isPlayoffOrSwiss ? renderBranchView() : renderTableView()}

      {/* Traditional List View for Reference */}
      <GlassCard className="p-6">
        <h4 className="font-display font-semibold text-lg mb-4 flex items-center">
          <Users className="w-5 h-5 mr-2" />
          Seeding List
        </h4>
        
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="participants">
            {(provided, snapshot) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className={`space-y-2 ${snapshot.isDraggingOver ? 'bg-primary/5 rounded-lg p-2' : ''}`}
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
                          {...provided.dragHandleProps}
                          className={`flex items-center p-4 border rounded-lg transition-all ${
                            snapshot.isDragging
                              ? 'shadow-lg bg-card border-primary'
                              : 'bg-card hover:bg-muted/50'
                          } ${!isApproved ? 'opacity-60' : ''}`}
                          data-testid={`participant-${participant.id}`}
                        >
                          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary text-white text-sm font-bold mr-4">
                            {index + 1}
                          </div>
                          
                          <Avatar className="w-10 h-10 mr-4">
                            <AvatarImage src={team?.logoUrl} alt={team?.name} />
                            <AvatarFallback>
                              {team?.tag || team?.name?.charAt(0) || 'T'}
                            </AvatarFallback>
                          </Avatar>
                          
                          <div className="flex-1">
                            <div className="font-semibold">{team?.name || 'Unknown Team'}</div>
                            <div className="text-sm text-muted-foreground">
                              {team?.tag && `Tag: ${team.tag}`}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {!isApproved && (
                              <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                                Pending Approval
                              </Badge>
                            )}
                            {isApproved && (
                              <Badge variant="outline" className="text-green-600 border-green-600">
                                Approved
                              </Badge>
                            )}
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

      {/* Add Participant Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Add Team to Position #{selectedSlot !== null ? selectedSlot + 1 : ''}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-3">
            {availableParticipants.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No available teams to add.</p>
                <p className="text-sm">All teams are already positioned.</p>
              </div>
            ) : (
              availableParticipants.map((participant) => {
                const team = getTeamById(participant.teamId);
                return (
                  <div
                    key={participant.id}
                    className="flex items-center p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                    onClick={() => handleSelectParticipant(participant.id)}
                    data-testid={`select-participant-${participant.id}`}
                  >
                    <Avatar className="w-10 h-10 mr-3">
                      <AvatarImage src={team?.logoUrl || undefined} alt={team?.name} />
                      <AvatarFallback>
                        {team?.tag || team?.name?.charAt(0) || 'T'}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="font-semibold">{team?.name || 'Unknown Team'}</div>
                      {team?.tag && (
                        <div className="text-sm text-primary">{team.tag}</div>
                      )}
                    </div>
                    
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      Approved
                    </Badge>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}