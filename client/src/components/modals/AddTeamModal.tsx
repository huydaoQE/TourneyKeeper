import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Users, Trophy, Plus } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { teamCreationSchema, type TeamCreationForm } from "@/lib/validations";
import type { Team, Participant } from "@shared/schema";

interface AddTeamModalProps {
  tournamentId: string;
  onClose: () => void;
}

export function AddTeamModal({ tournamentId, onClose }: AddTeamModalProps) {
  const { toast } = useToast();
  const [mode, setMode] = useState<'create' | 'existing'>('create');

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["/api/v1/teams"]
  });

  const { data: participants = [] } = useQuery<Participant[]>({
    queryKey: ["/api/v1/tournaments", tournamentId, "participants"],
    enabled: !!tournamentId
  });

  const addParticipantMutation = useMutation({
    mutationFn: (teamId: string) => 
      api.tournaments.addParticipant(tournamentId, { 
        teamId,
        seed: null,
        approvedAt: new Date(),
        divisionId: null
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/v1/tournaments", tournamentId, "participants"] 
      });
      toast({
        title: "Team Added",
        description: "Team has been added to the tournament."
      });
      onClose();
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
      addParticipantMutation.mutate(team.id);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create team.",
        variant: "destructive"
      });
    }
  });

  const form = useForm<TeamCreationForm>({
    resolver: zodResolver(teamCreationSchema),
    defaultValues: {
      name: "",
      tag: "",
      logoUrl: ""
    }
  });

  const availableTeams = teams.filter(team => 
    !participants.some((p: Participant) => p.teamId === team.id)
  );

  const handleCreateTeam = (data: TeamCreationForm) => {
    createTeamMutation.mutate(data);
  };

  const handleAddExistingTeam = (teamId: string) => {
    addParticipantMutation.mutate(teamId);
  };

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="flex space-x-4">
        <Button
          variant={mode === 'create' ? 'default' : 'outline'}
          onClick={() => setMode('create')}
          className="flex-1"
          data-testid="button-create-mode"
        >
          Create New Team
        </Button>
        <Button
          variant={mode === 'existing' ? 'default' : 'outline'}
          onClick={() => setMode('existing')}
          className="flex-1"
          disabled={availableTeams.length === 0}
          data-testid="button-existing-mode"
        >
          Add Existing Team
        </Button>
      </div>

      {mode === 'create' ? (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleCreateTeam)} className="space-y-4">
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
                        data-testid="input-new-team-name"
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
                        data-testid="input-new-team-tag"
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
                      data-testid="input-new-team-logo"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                data-testid="button-cancel-create-team"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createTeamMutation.isPending || addParticipantMutation.isPending}
                data-testid="button-submit-create-team"
              >
                {createTeamMutation.isPending || addParticipantMutation.isPending ? "Creating..." : "Create & Add Team"}
              </Button>
            </div>
          </form>
        </Form>
      ) : (
        <div className="space-y-4">
          {availableTeams.length > 0 ? (
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {availableTeams.map((team) => (
                <div
                  key={team.id}
                  className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  data-testid={`existing-team-${team.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={team.logoUrl || undefined} alt={team.name} />
                      <AvatarFallback>
                        {team.tag || team.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{team.name}</p>
                      {team.tag && (
                        <p className="text-sm text-muted-foreground">{team.tag}</p>
                      )}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleAddExistingTeam(team.id)}
                    disabled={addParticipantMutation.isPending}
                    data-testid={`button-add-existing-team-${team.id}`}
                  >
                    {addParticipantMutation.isPending ? "Adding..." : "Add"}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">No available teams to add</p>
              <p className="text-sm text-muted-foreground mt-1">
                All existing teams are already in this tournament
              </p>
            </div>
          )}
          
          <div className="flex justify-end pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              data-testid="button-cancel-add-existing"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
