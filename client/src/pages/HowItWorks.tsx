import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  Users, 
  Calendar, 
  Settings, 
  BarChart3, 
  Medal,
  Play,
  CheckCircle,
  ArrowRight,
  Zap,
  Target,
  Clock
} from "lucide-react";
import { Link } from "wouter";

export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Create Your Tournament",
      description: "Set up your tournament in minutes with our intuitive wizard. Choose format, rules, and branding.",
      icon: <Trophy className="w-8 h-8" />,
      features: ["Multiple formats (Playoff, Group, Swiss)", "Custom branding & logos", "Flexible rules & settings"]
    },
    {
      number: "02", 
      title: "Manage Participants",
      description: "Invite teams, handle registrations, and organize participants with powerful management tools.",
      icon: <Users className="w-8 h-8" />,
      features: ["Easy team registration", "Participant approval system", "Seeding & bracket management"]
    },
    {
      number: "03",
      title: "Schedule & Run",
      description: "Create match schedules, track scores in real-time, and keep everyone updated automatically.",
      icon: <Calendar className="w-8 h-8" />,
      features: ["Automated scheduling", "Live score reporting", "Real-time bracket updates"]
    },
    {
      number: "04",
      title: "Analyze & Celebrate",
      description: "View detailed statistics, generate reports, and celebrate your champions with automated results.",
      icon: <BarChart3 className="w-8 h-8" />,
      features: ["Comprehensive analytics", "Automated brackets", "Winner celebrations"]
    }
  ];

  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Lightning Fast Setup",
      description: "Get your tournament running in under 10 minutes with our streamlined creation process."
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "Professional Results",
      description: "Generate beautiful brackets, standings, and reports that look professionally designed."
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Real-Time Updates",
      description: "All participants see live scores and bracket progression as matches are completed."
    }
  ];

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-6 mb-16">
          <Badge variant="outline" className="px-4 py-2">
            <Play className="w-4 h-4 mr-2" />
            How TournamentPro Works
          </Badge>
          <h1 className="font-display font-bold text-4xl lg:text-6xl">
            From Setup to <span className="gradient-text">Champion</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Our platform makes tournament management effortless. Follow these simple steps to create, 
            manage, and run professional tournaments that engage participants and deliver results.
          </p>
        </div>

        {/* Main Steps */}
        <div className="space-y-16 mb-20">
          {steps.map((step, index) => (
            <div key={step.number} className="relative">
              {/* Connecting Line */}
              {index < steps.length - 1 && (
                <div className="absolute left-1/2 top-full w-px h-16 bg-gradient-to-b from-primary/20 to-transparent transform -translate-x-1/2 z-0 hidden lg:block" />
              )}
              
              <GlassCard className="relative z-10">
                <div className={`grid lg:grid-cols-2 gap-8 items-center p-8 ${index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''}`}>
                  {/* Content */}
                  <div className={`space-y-6 ${index % 2 === 1 ? 'lg:col-start-2' : ''}`}>
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
                        {step.number}
                      </div>
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        {step.icon}
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-display font-bold text-2xl mb-3">{step.title}</h3>
                      <p className="text-muted-foreground text-lg mb-6">{step.description}</p>
                    </div>
                    
                    <div className="space-y-3">
                      {step.features.map((feature, i) => (
                        <div key={i} className="flex items-center space-x-3">
                          <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Visual/Demo Area */}
                  <div className={`${index % 2 === 1 ? 'lg:col-start-1' : ''}`}>
                    <div className="aspect-video rounded-lg bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center border-2 border-dashed border-border">
                      <div className="text-center space-y-3">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mx-auto">
                          {step.icon}
                        </div>
                        <p className="text-muted-foreground text-sm">Interactive Demo</p>
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            </div>
          ))}
        </div>

        {/* Additional Features */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl mb-4">Why Organizers Choose Us</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Beyond the basics, we provide advanced features that make tournament management professional and enjoyable.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <GlassCard key={index} className="p-6 text-center">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <GlassCard className="p-8 text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <Medal className="w-16 h-16 text-primary mx-auto" />
            <div>
              <h2 className="font-display font-bold text-3xl mb-4">Ready to Create Your First Tournament?</h2>
              <p className="text-muted-foreground mb-6">
                Join thousands of organizers who trust TournamentPro for their events. 
                Start your tournament journey today.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/wizard">
                <Button size="lg" className="group" data-testid="button-create-tournament">
                  Create Tournament
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/tournaments">
                <Button variant="outline" size="lg" data-testid="button-browse-tournaments">
                  Browse Examples
                </Button>
              </Link>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}