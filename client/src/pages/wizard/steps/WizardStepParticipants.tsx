import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { teamCreationSchema, type TeamCreationForm } from "@/lib/validations";
import { api } from "@/lib/api";
import { useWizardStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { Plus, Users, Trophy, Upload } from "lucide-react";
import type { Team, Participant } from "@shared/schema";
import { useEffect } from "react";

export function WizardStepParticipants() {
  const { tournamentData, setValid } = useWizardStore();
  const { toast } = useToast();
  const [showAddTeamModal, setShowAddTeamModal] = useState(false);

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["/api/v1/teams"]
  });

  const { data: participants = [] } = useQuery<Participant[]>({
    queryKey: ["/api/v1/tournaments", tournamentData.id, "participants"],
    enabled: !!tournamentData.id && typeof tournamentData.id === 'string'
  });

  const addParticipantMutation = useMutation({
    mutationFn: (teamId: string) => 
      api.tournaments.addParticipant(tournamentData.id!, { 
        teamId,
        seed: null,
        approvedAt: null,
        divisionId: null
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/v1/tournaments", tournamentData.id, "participants"] 
      });
      toast({
        title: "Team Added",
        description: "Team has been added to the tournament."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add team to tournament.",
        variant: "destructive"
      });
    }
  });

  const createTeamMutation = useMutation({
    mutationFn: api.teams.create,
    onSuccess: (team) => {
      queryClient.invalidateQueries({ queryKey: ["/api/v1/teams"] });
      // Auto-add the newly created team to tournament
      if (tournamentData.id && typeof tournamentData.id === 'string') {
        addParticipantMutation.mutate(team.id);
      }
      setShowAddTeamModal(false);
      toast({
        title: "Team Created",
        description: "Team has been created and added to the tournament."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create team.",
        variant: "destructive"
      });
    }
  });

  // Check if step is valid (has at least 2 participants for most formats)
  useEffect(() => {
    const minParticipants = tournamentData.formatType === 'SWISS' ? 4 : 2;
    setValid(participants.length >= minParticipants);
  }, [participants.length, tournamentData.formatType, setValid]);

  const availableTeams = teams.filter(team => 
    !participants.some(p => p.teamId === team.id)
  );

  const form = useForm<TeamCreationForm>({
    resolver: zodResolver(teamCreationSchema),
    defaultValues: {
      name: "",
      tag: "",
      logoUrl: ""
    }
  });

  const handleCreateTeam = (data: TeamCreationForm) => {
    createTeamMutation.mutate(data);
  };

  const handleAddExistingTeam = (teamId: string) => {
    if (tournamentData.id) {
      addParticipantMutation.mutate(teamId);
    }
  };

  const getParticipantTeam = (participant: Participant) => {
    return teams.find(team => team.id === participant.teamId);
  };

  const getMinParticipants = () => {
    switch (tournamentData.formatType) {
      case 'SWISS': return 4;
      case 'GROUP': return 6;
      case 'PLAYOFF': return 4;
      default: return 2;
    }
  };

  const minParticipants = getMinParticipants();

  return (
    <div className="space-y-8">
      {/* Current Participants */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-display font-bold text-xl">Tournament Participants</h3>
            <p className="text-muted-foreground">
              {participants.length} team{participants.length !== 1 ? 's' : ''} registered
              {participants.length < minParticipants && (
                <span className="text-accent ml-2">
                  (Minimum {minParticipants} required)
                </span>
              )}
            </p>
          </div>
          
          <div className="flex space-x-2">
            <Button variant="outline" data-testid="button-import-csv">
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
            
            <Dialog open={showAddTeamModal} onOpenChange={setShowAddTeamModal}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-team">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Team
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Team to Tournament</DialogTitle>
                </DialogHeader>
                <AddTeamForm
                  onCreateTeam={handleCreateTeam}
                  onAddExistingTeam={handleAddExistingTeam}
                  availableTeams={availableTeams}
                  form={form}
                  isCreating={createTeamMutation.isPending}
                  isAdding={addParticipantMutation.isPending}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {participants.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {participants.map((participant, index) => {
              const team = getParticipantTeam(participant);
              return (
                <GlassCard key={participant.id} className="p-4" data-testid={`participant-card-${participant.id}`}>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                      {team?.logoUrl ? (
                        <img src={team.logoUrl} alt={team.name} className="w-10 h-10 rounded-full" />
                      ) : (
                        <Trophy className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{team?.name || 'Unknown Team'}</h4>
                      {team?.tag && (
                        <p className="text-sm text-primary">{team.tag}</p>
                      )}
                      {participant.seed && (
                        <Badge variant="outline" className="text-xs mt-1">
                          Seed #{participant.seed}
                        </Badge>
                      )}
                    </div>
                    <Badge variant="outline" className="text-xs">
                      #{index + 1}
                    </Badge>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        ) : (
          <GlassCard className="p-16 text-center">
            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display font-bold text-xl mb-2">No Teams Yet</h3>
            <p className="text-muted-foreground mb-6">
              Add teams to your tournament to get started. You need at least {minParticipants} teams for this format.
            </p>
            <Button onClick={() => setShowAddTeamModal(true)} data-testid="button-add-first-team">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Team
            </Button>
          </GlassCard>
        )}
      </div>

      {/* Tournament Requirements */}
      <GlassCard className="p-6">
        <h3 className="font-display font-semibold text-lg mb-4">Format Requirements</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Minimum participants</span>
            <span className={participants.length >= minParticipants ? 'text-primary' : 'text-accent'}>
              {participants.length} / {minParticipants}
            </span>
          </div>
          
          {tournamentData.expectedParticipants && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Expected participants</span>
              <span className="text-muted-foreground">
                {participants.length} / {tournamentData.expectedParticipants}
              </span>
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Format</span>
            <Badge variant="outline">{tournamentData.formatType}</Badge>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

interface AddTeamFormProps {
  onCreateTeam: (data: TeamCreationForm) => void;
  onAddExistingTeam: (teamId: string) => void;
  availableTeams: Team[];
  form: any;
  isCreating: boolean;
  isAdding: boolean;
}

function AddTeamForm({ 
  onCreateTeam, 
  onAddExistingTeam, 
  availableTeams, 
  form, 
  isCreating, 
  isAdding 
}: AddTeamFormProps) {
  const [mode, setMode] = useState<'create' | 'existing'>('create');

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex space-x-4">
        <Button
          variant={mode === 'create' ? 'default' : 'outline'}
          onClick={() => setMode('create')}
          className="flex-1"
          data-testid="button-create-new-team"
        >
          Create New Team
        </Button>
        <Button
          variant={mode === 'existing' ? 'default' : 'outline'}
          onClick={() => setMode('existing')}
          className="flex-1"
          disabled={availableTeams.length === 0}
          data-testid="button-add-existing-team"
        >
          Add Existing Team
        </Button>
      </div>

      {mode === 'create' ? (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onCreateTeam)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team Name *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., Thunder Bolts"
                        {...field}
                        data-testid="input-team-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tag"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Team Tag</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., TB"
                        maxLength={6}
                        {...field}
                        data-testid="input-team-tag"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="logoUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Logo URL (Optional)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="https://example.com/logo.png"
                      {...field}
                      data-testid="input-team-logo"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isCreating}
              data-testid="button-submit-create-team"
            >
              {isCreating ? "Creating..." : "Create Team"}
            </Button>
          </form>
        </Form>
      ) : (
        <div className="space-y-4">
          {availableTeams.length > 0 ? (
            <div className="grid gap-3 max-h-60 overflow-y-auto">
              {availableTeams.map((team) => (
                <div
                  key={team.id}
                  className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                      {team.logoUrl ? (
                        <img src={team.logoUrl} alt={team.name} className="w-8 h-8 rounded-full" />
                      ) : (
                        <Trophy className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold">{team.name}</p>
                      {team.tag && (
                        <p className="text-sm text-muted-foreground">{team.tag}</p>
                      )}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => onAddExistingTeam(team.id)}
                    disabled={isAdding}
                    data-testid={`button-add-team-${team.id}`}
                  >
                    {isAdding ? "Adding..." : "Add"}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">No available teams to add</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
