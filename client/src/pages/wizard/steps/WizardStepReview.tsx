import { useWizardStore } from "@/lib/store";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { 
  Trophy, 
  Calendar, 
  MapPin, 
  Users, 
  Settings, 
  Globe,
  Clock,
  Target
} from "lucide-react";
import type { Discipline } from "@shared/schema";

export function WizardStepReview() {
  const { tournamentData, setValid } = useWizardStore();

  const { data: disciplines = [] } = useQuery<Discipline[]>({
    queryKey: ["/api/v1/disciplines"]
  });

  useEffect(() => {
    // Always valid - this is just a review step
    setValid(true);
  }, [setValid]);

  const discipline = disciplines.find(d => d.id === tournamentData.disciplineId);

  const formatDetails = {
    PLAYOFF: "Single/Double Elimination",
    GROUP: "Round-Robin Groups",
    SWISS: "Swiss System"
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case 'PLAYOFF': return Trophy;
      case 'GROUP': return Users;
      case 'SWISS': return Target;
      default: return Settings;
    }
  };

  const FormatIcon = getFormatIcon(tournamentData.formatType || '');

  return (
    <div className="space-y-6">
      {/* Tournament Summary */}
      <GlassCard className="p-6">
        <h3 className="font-display font-bold text-xl mb-4">Tournament Summary</h3>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-lg">{tournamentData.name}</h4>
            {tournamentData.slogan && (
              <p className="text-primary italic">{tournamentData.slogan}</p>
            )}
          </div>
          
          {tournamentData.description && (
            <p className="text-muted-foreground">{tournamentData.description}</p>
          )}
        </div>
      </GlassCard>

      {/* Configuration Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Info */}
        <GlassCard className="p-6">
          <h4 className="font-display font-semibold text-lg mb-4 flex items-center">
            <Settings className="w-5 h-5 mr-2" />
            Basic Information
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Discipline</span>
              <span className="font-medium">{discipline?.name || 'Not selected'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Category</span>
              <Badge variant="outline">
                {discipline?.category || 'Unknown'}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Expected Participants</span>
              <span className="font-medium">{tournamentData.expectedParticipants || 'Not set'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Timezone</span>
              <span className="font-medium">{tournamentData.timezone}</span>
            </div>
          </div>
        </GlassCard>

        {/* Format Details */}
        <GlassCard className="p-6">
          <h4 className="font-display font-semibold text-lg mb-4 flex items-center">
            <FormatIcon className="w-5 h-5 mr-2" />
            Tournament Format
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Format</span>
              <Badge className="bg-primary text-primary-foreground">
                {tournamentData.formatType}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Description</span>
              <span className="font-medium text-sm">
                {formatDetails[tournamentData.formatType as keyof typeof formatDetails] || 'Unknown'}
              </span>
            </div>
            
            {/* Format-specific settings */}
            {tournamentData.settingsJson && (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Best Of</span>
                  <span className="font-medium">
                    {(tournamentData.settingsJson as any)?.bestOf || 1}
                  </span>
                </div>
                
                {tournamentData.formatType === 'PLAYOFF' && (tournamentData.settingsJson as any)?.thirdPlace && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Third Place Match</span>
                    <Badge variant="secondary">Enabled</Badge>
                  </div>
                )}
                
                {tournamentData.formatType === 'GROUP' && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Group Size</span>
                      <span className="font-medium">
                        {(tournamentData.settingsJson as any)?.groupSize || 4}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Teams Advancing</span>
                      <span className="font-medium">
                        {(tournamentData.settingsJson as any)?.advanceCount || 2}
                      </span>
                    </div>
                  </>
                )}
                
                {tournamentData.formatType === 'SWISS' && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rounds</span>
                    <span className="font-medium">
                      {(tournamentData.settingsJson as any)?.rounds || 5}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </GlassCard>

        {/* Location & Schedule */}
        <GlassCard className="p-6">
          <h4 className="font-display font-semibold text-lg mb-4 flex items-center">
            <MapPin className="w-5 h-5 mr-2" />
            Location & Schedule
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Location</span>
              <span className="font-medium">{tournamentData.location || 'Not set'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Registration Start</span>
              <span className="font-medium">
                {tournamentData.regStart 
                  ? new Date(tournamentData.regStart).toLocaleDateString()
                  : 'Not set'
                }
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Registration End</span>
              <span className="font-medium">
                {tournamentData.regEnd 
                  ? new Date(tournamentData.regEnd).toLocaleDateString()
                  : 'Not set'
                }
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tournament Start</span>
              <span className="font-medium">
                {tournamentData.startsAt 
                  ? new Date(tournamentData.startsAt).toLocaleDateString()
                  : 'Not set'
                }
              </span>
            </div>
          </div>
        </GlassCard>

        {/* Visibility & Access */}
        <GlassCard className="p-6">
          <h4 className="font-display font-semibold text-lg mb-4 flex items-center">
            <Globe className="w-5 h-5 mr-2" />
            Visibility & Access
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Visibility</span>
              <Badge variant={tournamentData.visibility === 'PUBLIC' ? 'default' : 'secondary'}>
                {tournamentData.visibility}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Registration Mode</span>
              <Badge variant={tournamentData.registrationMode === 'OPEN' ? 'default' : 'secondary'}>
                {tournamentData.registrationMode}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <Badge variant="outline">
                {tournamentData.status || 'DRAFT'}
              </Badge>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Next Steps */}
      <GlassCard className="p-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
        <h4 className="font-display font-semibold text-lg mb-4">Next Steps</h4>
        <div className="space-y-3">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-bold mt-0.5">
              1
            </div>
            <div>
              <p className="font-medium">Add Participants</p>
              <p className="text-sm text-muted-foreground">
                Add teams to your tournament and manage registration
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-secondary rounded-full flex items-center justify-center text-secondary-foreground text-sm font-bold mt-0.5">
              2
            </div>
            <div>
              <p className="font-medium">Customize Branding</p>
              <p className="text-sm text-muted-foreground">
                Add logos, sponsors, and create a landing page
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center text-accent-foreground text-sm font-bold mt-0.5">
              3
            </div>
            <div>
              <p className="font-medium">Launch Tournament</p>
              <p className="text-sm text-muted-foreground">
                Publish your tournament and start accepting registrations
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Review Actions */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-display font-semibold text-lg">Ready to Continue?</h4>
            <p className="text-muted-foreground">
              Review your settings above. You can always change these later.
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" data-testid="button-edit-settings">
              <Settings className="w-4 h-4 mr-2" />
              Edit Settings
            </Button>
            <Button 
              className="bg-gradient-to-r from-primary to-secondary text-primary-foreground"
              data-testid="button-continue-to-branding"
            >
              Continue to Branding
            </Button>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
