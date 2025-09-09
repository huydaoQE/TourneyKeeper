import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Upload, 
  Check, 
  X, 
  Clock,
  Trophy,
  MoreHorizontal
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { AddTeamModal } from "@/components/modals/AddTeamModal";
import type { Participant, Team } from "@shared/schema";

interface ParticipantManagerProps {
  tournamentId: string;
}

export function ParticipantManager({ tournamentId }: ParticipantManagerProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);

  const { data: participants = [], isLoading } = useQuery<Participant[]>({
    queryKey: ["/api/v1/tournaments", tournamentId, "participants"],
    enabled: !!tournamentId
  });

  const { data: teams = [] } = useQuery<Team[]>({
    queryKey: ["/api/v1/teams"]
  });

  const updateParticipantMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Participant> }) =>
      fetch(`/api/v1/participants/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(res => res.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/v1/tournaments", tournamentId, "participants"] 
      });
      toast({
        title: "Participant Updated",
        description: "Participant status has been updated."
      });
    }
  });

  const getTeamById = (teamId: string) => {
    return teams.find(team => team.id === teamId);
  };

  const filteredParticipants = participants.filter(participant => {
    const team = getTeamById(participant.teamId);
    const matchesSearch = !searchQuery || 
      team?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      team?.tag?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || 
      (statusFilter === "approved" && participant.approvedAt) ||
      (statusFilter === "pending" && !participant.approvedAt);
    
    return matchesSearch && matchesStatus;
  });

  const approvedCount = participants.filter(p => p.approvedAt).length;
  const pendingCount = participants.filter(p => !p.approvedAt).length;

  const handleApprove = (participantId: string) => {
    updateParticipantMutation.mutate({
      id: participantId,
      data: { approvedAt: new Date() }
    });
  };

  const handleReject = (participantId: string) => {
    // In a real app, you might want to remove or mark as rejected
    updateParticipantMutation.mutate({
      id: participantId,
      data: { approvedAt: null as any }
    });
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

  return (
    <div className="space-y-6">
      {/* Header and Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="text-center">
          <Users className="w-8 h-8 text-primary mx-auto mb-2" />
          <p className="text-2xl font-bold">{participants.length}</p>
          <p className="text-sm text-muted-foreground">Total Participants</p>
        </GlassCard>
        
        <GlassCard className="text-center">
          <Check className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <p className="text-2xl font-bold">{approvedCount}</p>
          <p className="text-sm text-muted-foreground">Approved</p>
        </GlassCard>
        
        <GlassCard className="text-center">
          <Clock className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
          <p className="text-2xl font-bold">{pendingCount}</p>
          <p className="text-sm text-muted-foreground">Pending</p>
        </GlassCard>
        
        <GlassCard className="text-center">
          <Trophy className="w-8 h-8 text-secondary mx-auto mb-2" />
          <p className="text-2xl font-bold">0</p>
          <p className="text-sm text-muted-foreground">Checked In</p>
        </GlassCard>
      </div>

      {/* Controls */}
      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-1 space-x-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search teams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-participants"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Participants</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending Approval</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex space-x-2">
            <Button variant="outline" data-testid="button-import-participants">
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
            
            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
              <DialogTrigger asChild>
                <Button data-testid="button-add-participant">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Team
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Team to Tournament</DialogTitle>
                </DialogHeader>
                <AddTeamModal 
                  tournamentId={tournamentId}
                  onClose={() => setShowAddModal(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </GlassCard>

      {/* Participants List */}
      <GlassCard className="p-6">
        <h3 className="font-display font-bold text-xl mb-6">Participants</h3>
        
        {filteredParticipants.length > 0 ? (
          <div className="space-y-4">
            {filteredParticipants.map((participant) => {
              const team = getTeamById(participant.teamId);
              return (
                <div
                  key={participant.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  data-testid={`participant-row-${participant.id}`}
                >
                  <div className="flex items-center space-x-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={team?.logoUrl} alt={team?.name} />
                      <AvatarFallback>
                        {team?.tag || team?.name?.charAt(0) || 'T'}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div>
                      <h4 className="font-semibold">{team?.name || 'Unknown Team'}</h4>
                      <div className="flex items-center space-x-2">
                        {team?.tag && (
                          <span className="text-sm text-primary">{team.tag}</span>
                        )}
                        {participant.seed && (
                          <Badge variant="outline" className="text-xs">
                            Seed #{participant.seed}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    {participant.approvedAt ? (
                      <div className="flex items-center space-x-2">
                        <Badge className="bg-green-500 text-white">
                          <Check className="w-3 h-3 mr-1" />
                          Approved
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(participant.approvedAt).toLocaleDateString()}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                          <Clock className="w-3 h-3 mr-1" />
                          Pending
                        </Badge>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            onClick={() => handleApprove(participant.id)}
                            disabled={updateParticipantMutation.isPending}
                            data-testid={`button-approve-${participant.id}`}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReject(participant.id)}
                            disabled={updateParticipantMutation.isPending}
                            data-testid={`button-reject-${participant.id}`}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    )}
                    
                    <Button size="sm" variant="ghost" data-testid={`button-participant-menu-${participant.id}`}>
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-display font-bold text-xl mb-2">No Participants Found</h3>
            <p className="text-muted-foreground mb-6">
              {searchQuery || statusFilter !== "all" 
                ? "Try adjusting your search or filter criteria."
                : "Start by adding teams to your tournament."
              }
            </p>
            {!searchQuery && statusFilter === "all" && (
              <Button onClick={() => setShowAddModal(true)} data-testid="button-add-first-participant">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Team
              </Button>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
