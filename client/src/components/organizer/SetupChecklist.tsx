import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Trophy, 
  Users, 
  Settings,
  PaintBucket,
  ExternalLink
} from "lucide-react";
import type { Tournament, Participant } from "@shared/schema";

interface SetupChecklistProps {
  tournament: Tournament;
  participants: Participant[];
}

export function SetupChecklist({ tournament, participants }: SetupChecklistProps) {
  const checklistItems = [
    {
      id: 'basic-info',
      title: 'Basic Information',
      description: 'Tournament name, description, and settings',
      completed: !!(tournament.name && tournament.disciplineId && tournament.formatType),
      required: true,
      icon: Settings,
      action: 'Edit',
      href: `/create?step=0&id=${tournament.id}`
    },
    {
      id: 'participants',
      title: 'Participants',
      description: `Add teams and manage registration (${participants.length} added)`,
      completed: participants.length >= 2,
      required: true,
      icon: Users,
      action: 'Manage',
      href: '#participants'
    },
    {
      id: 'schedule',
      title: 'Tournament Schedule',
      description: 'Set dates for registration and tournament start',
      completed: !!(tournament.regStart && tournament.startsAt),
      required: false,
      icon: Clock,
      action: 'Schedule',
      href: `/create?step=4&id=${tournament.id}`
    },
    {
      id: 'branding',
      title: 'Branding & Sponsors',
      description: 'Customize appearance and add sponsors',
      completed: false, // TODO: Check if landing page exists
      required: false,
      icon: PaintBucket,
      action: 'Customize',
      href: `/create?step=5&id=${tournament.id}`
    },
    {
      id: 'publish',
      title: 'Publish Tournament',
      description: 'Make your tournament visible to participants',
      completed: tournament.status !== 'DRAFT',
      required: true,
      icon: Trophy,
      action: 'Publish',
      href: '#publish'
    }
  ];

  const completedItems = checklistItems.filter(item => item.completed).length;
  const requiredItems = checklistItems.filter(item => item.required).length;
  const completedRequired = checklistItems.filter(item => item.required && item.completed).length;
  const progress = (completedItems / checklistItems.length) * 100;
  const canPublish = completedRequired === requiredItems;

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-2xl mb-2">Setup Progress</h3>
            <p className="text-muted-foreground">
              Complete the setup to launch your tournament
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-primary mb-1">
              {Math.round(progress)}%
            </div>
            <div className="text-sm text-muted-foreground">
              {completedItems} of {checklistItems.length} completed
            </div>
          </div>
        </div>
        
        <Progress value={progress} className="h-3 mb-4" />
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Badge variant={canPublish ? "default" : "secondary"}>
              {completedRequired}/{requiredItems} Required Steps
            </Badge>
            <Badge variant="outline">
              {completedItems}/{checklistItems.length} Total Steps
            </Badge>
          </div>
          
          {canPublish && tournament.status === 'DRAFT' && (
            <Button 
              className="bg-gradient-to-r from-primary to-secondary text-primary-foreground neon-glow"
              data-testid="button-quick-publish"
            >
              <Trophy className="w-4 h-4 mr-2" />
              Ready to Publish!
            </Button>
          )}
        </div>
      </GlassCard>

      {/* Checklist Items */}
      <div className="grid gap-4">
        {checklistItems.map((item) => {
          const Icon = item.icon;
          return (
            <GlassCard 
              key={item.id} 
              className={`p-6 transition-all duration-300 ${
                item.completed ? 'neon-glow' : 'hover:neon-glow'
              }`}
              data-testid={`checklist-item-${item.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    item.completed 
                      ? 'bg-primary text-primary-foreground' 
                      : item.required
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {item.completed ? (
                      <CheckCircle className="w-6 h-6" />
                    ) : item.required ? (
                      <AlertCircle className="w-6 h-6" />
                    ) : (
                      <Icon className="w-6 h-6" />
                    )}
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-display font-semibold text-lg">
                        {item.title}
                      </h4>
                      {item.required && (
                        <Badge variant="destructive" className="text-xs">
                          Required
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {item.completed && (
                    <Badge variant="default" className="bg-primary text-primary-foreground">
                      Complete
                    </Badge>
                  )}
                  
                  {item.href.startsWith('#') ? (
                    <Button 
                      variant={item.completed ? "outline" : "default"}
                      onClick={() => {
                        // Handle internal navigation or actions
                        if (item.href === '#participants') {
                          // Switch to participants tab
                        } else if (item.href === '#publish') {
                          // Handle publish action
                        }
                      }}
                      data-testid={`button-${item.id}-action`}
                    >
                      {item.action}
                    </Button>
                  ) : (
                    <Link href={item.href}>
                      <Button 
                        variant={item.completed ? "outline" : "default"}
                        data-testid={`button-${item.id}-action`}
                      >
                        {item.action}
                        <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Next Steps */}
      {canPublish && tournament.status === 'DRAFT' && (
        <GlassCard className="p-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="font-display font-bold text-lg mb-1">
                Ready to Launch! 🚀
              </h4>
              <p className="text-muted-foreground">
                Your tournament is ready to be published. Participants will be able to register and view tournament details.
              </p>
            </div>
            <Button 
              size="lg"
              className="bg-gradient-to-r from-primary to-secondary text-primary-foreground neon-glow"
              data-testid="button-launch-tournament"
            >
              <Trophy className="w-5 h-5 mr-2" />
              Launch Tournament
            </Button>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
