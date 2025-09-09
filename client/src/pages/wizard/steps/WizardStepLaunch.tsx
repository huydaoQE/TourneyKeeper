import { useWizardStore } from "@/lib/store";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { 
  Rocket, 
  Trophy, 
  Calendar, 
  MapPin, 
  Users, 
  Settings, 
  Globe,
  Clock,
  Target,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Crown
} from "lucide-react";
import type { Discipline } from "@shared/schema";

export function WizardStepLaunch() {
  const { tournamentData, updateTournament, setValid } = useWizardStore();
  const [publishSettings, setPublishSettings] = useState({
    visibility: tournamentData.visibility || "PUBLIC" as "PUBLIC" | "UNLISTED",
    allowRegistration: true,
    generateInviteCodes: false,
    maxInviteCodes: 10,
    notifyParticipants: true,
    scheduledStart: ""
  });

  const { data: disciplines = [] } = useQuery<Discipline[]>({
    queryKey: ["/api/v1/disciplines"]
  });

  useEffect(() => {
    // Always valid - ready to launch
    setValid(true);
    updateTournament({
      visibility: publishSettings.visibility,
      allowRegistration: publishSettings.allowRegistration,
      scheduledStart: publishSettings.scheduledStart
    });
  }, [publishSettings, updateTournament, setValid]);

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

  const updatePublishSettings = (key: string, value: any) => {
    setPublishSettings(prev => ({ ...prev, [key]: value }));
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'Title': return Crown;
      case 'Gold': return Trophy;
      default: return Sparkles;
    }
  };

  const sponsors = tournamentData.sponsors || [];
  const titleSponsors = sponsors.filter(s => s.tier === 'Title');
  const otherSponsors = sponsors.filter(s => s.tier !== 'Title');

  return (
    <div className="space-y-6">
      {/* Launch Overview */}
      <GlassCard className="p-6">
        <div className="flex items-center mb-4">
          <Rocket className="w-6 h-6 mr-3 text-primary" />
          <h3 className="font-display font-bold text-xl">Ready to Launch!</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>Tournament configuration complete</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>All required fields filled</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span>Ready for participants</span>
          </div>
        </div>
      </GlassCard>

      {/* Tournament Preview */}
      <GlassCard className="p-6">
        <h3 className="font-display font-bold text-xl mb-4">Tournament Preview</h3>
        
        <div className="space-y-4">
          <div>
            <h4 className="font-bold text-2xl">{tournamentData.name}</h4>
            {tournamentData.slogan && (
              <p className="text-primary text-lg italic">{tournamentData.slogan}</p>
            )}
            {titleSponsors.length > 0 && (
              <div className="flex items-center mt-2">
                <span className="text-sm text-muted-foreground mr-2">Presented by:</span>
                {titleSponsors.map((sponsor, idx) => {
                  const TierIcon = getTierIcon(sponsor.tier);
                  return (
                    <Badge key={idx} className="bg-purple-500/20 text-purple-600 border-purple-500/30 mr-2">
                      <TierIcon className="w-3 h-3 mr-1" />
                      {sponsor.name}
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>
          
          {tournamentData.description && (
            <p className="text-muted-foreground">{tournamentData.description}</p>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
            <div className="flex items-center space-x-2">
              <Target className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">{discipline?.name || "Unknown Sport"}</span>
            </div>
            <div className="flex items-center space-x-2">
              <FormatIcon className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">{formatDetails[tournamentData.formatType as keyof typeof formatDetails]}</span>
            </div>
            {tournamentData.location && (
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{tournamentData.location}</span>
              </div>
            )}
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">{tournamentData.expectedParticipants || 'TBD'} teams</span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Publishing Settings */}
      <GlassCard className="p-6">
        <h3 className="font-display font-bold text-xl mb-4">Publishing Settings</h3>
        
        <div className="space-y-6">
          {/* Visibility */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Tournament Visibility</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <input
                  type="radio"
                  id="public"
                  name="visibility"
                  checked={publishSettings.visibility === "PUBLIC"}
                  onChange={() => updatePublishSettings('visibility', 'PUBLIC')}
                  data-testid="radio-visibility-public"
                />
                <label htmlFor="public" className="flex items-center space-x-2 cursor-pointer">
                  <Globe className="w-4 h-4" />
                  <span>Public - Anyone can find and view this tournament</span>
                </label>
              </div>
              <div className="flex items-center space-x-3">
                <input
                  type="radio"
                  id="unlisted"
                  name="visibility"
                  checked={publishSettings.visibility === "UNLISTED"}
                  onChange={() => updatePublishSettings('visibility', 'UNLISTED')}
                  data-testid="radio-visibility-unlisted"
                />
                <label htmlFor="unlisted" className="flex items-center space-x-2 cursor-pointer">
                  <EyeOff className="w-4 h-4" />
                  <span>Unlisted - Only accessible via direct link</span>
                </label>
              </div>
            </div>
          </div>

          {/* Registration Settings */}
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-semibold">Allow New Registration</Label>
              <p className="text-sm text-muted-foreground">Let new teams register for the tournament</p>
            </div>
            <Switch
              checked={publishSettings.allowRegistration}
              onCheckedChange={(checked) => updatePublishSettings('allowRegistration', checked)}
              data-testid="switch-allow-registration"
            />
          </div>

          {/* Invite Codes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-semibold">Generate Invite Codes</Label>
                <p className="text-sm text-muted-foreground">Create invite codes for controlled access</p>
              </div>
              <Switch
                checked={publishSettings.generateInviteCodes}
                onCheckedChange={(checked) => updatePublishSettings('generateInviteCodes', checked)}
                data-testid="switch-generate-invite-codes"
              />
            </div>
            
            {publishSettings.generateInviteCodes && (
              <div>
                <Label>Number of invite codes to generate</Label>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={publishSettings.maxInviteCodes}
                  onChange={(e) => updatePublishSettings('maxInviteCodes', parseInt(e.target.value))}
                  className="w-32"
                  data-testid="input-max-invite-codes"
                />
              </div>
            )}
          </div>

          {/* Scheduled Start */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Scheduled Start (Optional)</Label>
            <Input
              type="datetime-local"
              value={publishSettings.scheduledStart}
              onChange={(e) => updatePublishSettings('scheduledStart', e.target.value)}
              data-testid="input-scheduled-start"
            />
            <p className="text-sm text-muted-foreground">When should the tournament begin? Leave empty to start manually.</p>
          </div>

          {/* Notifications */}
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-semibold">Notify Participants</Label>
              <p className="text-sm text-muted-foreground">Send notifications about tournament updates</p>
            </div>
            <Switch
              checked={publishSettings.notifyParticipants}
              onCheckedChange={(checked) => updatePublishSettings('notifyParticipants', checked)}
              data-testid="switch-notify-participants"
            />
          </div>
        </div>
      </GlassCard>

      {/* Launch Confirmation */}
      <GlassCard className="p-6 border-primary/50">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
          <div>
            <h4 className="font-semibold">Ready to publish?</h4>
            <p className="text-sm text-muted-foreground mt-1">
              Once published, your tournament will be live and participants can start registering. 
              You can still make changes after publishing, but some settings may be limited once matches begin.
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Sponsors Display */}
      {otherSponsors.length > 0 && (
        <GlassCard className="p-6">
          <h4 className="font-semibold mb-3">Tournament Sponsors</h4>
          <div className="flex flex-wrap gap-2">
            {otherSponsors.map((sponsor, idx) => {
              const TierIcon = getTierIcon(sponsor.tier);
              const getTierColor = (tier: string) => {
                switch (tier) {
                  case 'Gold': return 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30';
                  case 'Silver': return 'bg-gray-500/20 text-gray-600 border-gray-500/30';
                  case 'Bronze': return 'bg-orange-500/20 text-orange-600 border-orange-500/30';
                  default: return 'bg-blue-500/20 text-blue-600 border-blue-500/30';
                }
              };
              
              return (
                <Badge key={idx} className={getTierColor(sponsor.tier)}>
                  <TierIcon className="w-3 h-3 mr-1" />
                  {sponsor.name}
                </Badge>
              );
            })}
          </div>
        </GlassCard>
      )}
    </div>
  );
}