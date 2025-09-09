import { Navigation } from "@/components/layout/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Settings, 
  TrendingUp, 
  Star, 
  Trophy,
  Gamepad2,
  Users,
  Calendar,
  Target,
  Check,
  Play,
  Plus,
  ArrowRight
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface Discipline {
  id: string;
  name: string;
  category: 'SPORT' | 'ESPORT';
}

interface Tournament {
  id: string;
  name: string;
  status: string;
  disciplineId: string;
  expectedParticipants?: number;
}

export default function Home() {
  const { data: disciplines = [] } = useQuery<Discipline[]>({
    queryKey: ["/api/v1/disciplines"]
  });

  const { data: liveTournaments = [] } = useQuery<Tournament[]>({
    queryKey: ["/api/v1/tournaments", { status: "LIVE" }]
  });

  const sportDisciplines = disciplines.filter(d => d.category === 'SPORT').slice(0, 2);
  const esportDisciplines = disciplines.filter(d => d.category === 'ESPORT').slice(0, 2);

  const getDisciplineImage = (name: string) => {
    const images = {
      'Football': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&h=400&fit=crop',
      'Basketball': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=400&fit=crop',
      'Dota 2': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=400&fit=crop',
      'League of Legends': 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=400&h=400&fit=crop'
    };
    return images[name as keyof typeof images] || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop';
  };

  const getDisciplineIcon = (name: string) => {
    if (name.includes('Football') || name.includes('Basketball')) {
      return <Trophy className="w-8 h-8 text-white" />;
    }
    return <Gamepad2 className="w-8 h-8 text-white" />;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 min-h-screen flex items-center">
        <div className="container mx-auto">
          <div className="text-center mb-16 animate-fade-in">
            <div className="inline-block mb-4">
              <span className="bg-gradient-to-r from-primary/20 to-secondary/20 text-primary px-4 py-2 rounded-full text-sm font-semibold border border-primary/30">
                🚀 Launch Your Tournament Today
              </span>
            </div>
            <h1 className="font-display font-bold text-5xl md:text-7xl mb-6 leading-tight">
              Create, Manage,<br/>
              and <span className="gradient-text">Compete</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
              The ultimate platform for organizing tournaments across sports and esports. 
              From draft to champion - all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/create">
                <Button 
                  size="lg"
                  className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground font-bold px-8 py-4 text-lg neon-glow floating"
                  data-testid="button-create-tournament"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Tournament
                </Button>
              </Link>
              <Button 
                size="lg"
                variant="outline"
                className="glass-card hover:bg-muted/20 text-foreground font-semibold px-8 py-4 text-lg border-2 border-transparent hover:border-primary/50"
                data-testid="button-watch-demo"
              >
                <Play className="w-5 h-5 mr-2" />
                Watch Demo
              </Button>
            </div>
          </div>

          {/* Sport/Esport Selection Grid */}
          <div className="mb-20">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-center mb-12">
              or Join the <span className="text-primary">Arena</span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {[...sportDisciplines, ...esportDisciplines].map((discipline) => (
                <Link 
                  key={discipline.id} 
                  href={`/tournaments?discipline=${discipline.id}`}
                  data-testid={`card-discipline-${discipline.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <GlassCard className="sport-card cursor-pointer group p-6" hover>
                    <div className="aspect-square rounded-xl mb-4 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center relative overflow-hidden">
                      <img 
                        src={getDisciplineImage(discipline.name)} 
                        alt={`${discipline.name} arena`}
                        className="absolute inset-0 w-full h-full object-cover rounded-xl" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-xl"></div>
                      <div className="relative z-10">
                        {getDisciplineIcon(discipline.name)}
                      </div>
                    </div>
                    <h3 className="font-display font-bold text-lg text-center mb-2">{discipline.name}</h3>
                    <p className="text-muted-foreground text-sm text-center">
                      {discipline.category === 'SPORT' ? '5v5 • 11v11' : '5v5 MOBA'}
                    </p>
                  </GlassCard>
                </Link>
              ))}
            </div>

            <div className="text-center mt-8">
              <Link href="/tournaments">
                <Button variant="ghost" className="text-primary hover:text-primary/80 font-semibold" data-testid="button-view-all-disciplines">
                  View All Disciplines <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-4xl md:text-5xl mb-6">
              Everything You Need to <span className="gradient-text">Dominate</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              From tournament creation to champion celebrations, we've got every aspect covered.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <GlassCard className="feature-card" hover neonGlow="blue">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mb-6 neon-glow">
                <Settings className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-display font-bold text-2xl mb-4">Organize</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Create tournaments in minutes with our intuitive wizard. Support for playoffs, groups, and Swiss formats.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center text-muted-foreground">
                  <Check className="w-4 h-4 text-primary mr-3" />
                  Drag & drop seeding
                </li>
                <li className="flex items-center text-muted-foreground">
                  <Check className="w-4 h-4 text-primary mr-3" />
                  Automated scheduling
                </li>
                <li className="flex items-center text-muted-foreground">
                  <Check className="w-4 h-4 text-primary mr-3" />
                  CSV participant import
                </li>
              </ul>
            </GlassCard>

            <GlassCard className="feature-card" hover neonGlow="purple">
              <div className="w-16 h-16 bg-gradient-to-br from-secondary to-accent rounded-2xl flex items-center justify-center mb-6 neon-glow-purple">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-display font-bold text-2xl mb-4">Track & Score</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Real-time match tracking with discipline-aware scoring systems. Track every goal, kill, and clutch moment.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center text-muted-foreground">
                  <Check className="w-4 h-4 text-secondary mr-3" />
                  Live match updates
                </li>
                <li className="flex items-center text-muted-foreground">
                  <Check className="w-4 h-4 text-secondary mr-3" />
                  Event-based scoring
                </li>
                <li className="flex items-center text-muted-foreground">
                  <Check className="w-4 h-4 text-secondary mr-3" />
                  Dispute management
                </li>
              </ul>
            </GlassCard>

            <GlassCard className="feature-card" hover neonGlow="red">
              <div className="w-16 h-16 bg-gradient-to-br from-accent to-primary rounded-2xl flex items-center justify-center mb-6 neon-glow-red">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-display font-bold text-2xl mb-4">Showcase</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                AI-powered landing pages that make your tournaments look professional. Share and promote with ease.
              </p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center text-muted-foreground">
                  <Check className="w-4 h-4 text-accent mr-3" />
                  AI content generation
                </li>
                <li className="flex items-center text-muted-foreground">
                  <Check className="w-4 h-4 text-accent mr-3" />
                  Sponsor integration
                </li>
                <li className="flex items-center text-muted-foreground">
                  <Check className="w-4 h-4 text-accent mr-3" />
                  Social media ready
                </li>
              </ul>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Tournament Creation Timeline */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display font-bold text-4xl md:text-5xl mb-6">
              From Idea to <span className="text-primary">Champion</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Follow our streamlined process to create and manage successful tournaments.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-7 gap-4 md:gap-2">
              {[
                { step: 0, title: "General", desc: "Name, description, dates" },
                { step: 1, title: "Discipline", desc: "Sport or esport type" },
                { step: 2, title: "Format", desc: "Playoff, groups, swiss" },
                { step: 3, title: "Teams", desc: "Add participants" },
                { step: 4, title: "Review", desc: "Final settings" },
                { step: 5, title: "Branding", desc: "Logo & sponsors" },
                { step: 6, title: "Launch", desc: "Go live!" }
              ].map((item, index) => (
                <div key={item.step} className="flex flex-col items-center text-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${
                    index % 3 === 0 ? 'bg-gradient-to-br from-primary to-secondary neon-glow' :
                    index % 3 === 1 ? 'bg-gradient-to-br from-secondary to-accent neon-glow-purple' :
                    'bg-gradient-to-br from-accent to-primary neon-glow-red'
                  }`}>
                    {item.step === 6 ? (
                      <Trophy className="w-5 h-5 text-white" />
                    ) : (
                      <span className="text-white font-bold">{item.step}</span>
                    )}
                  </div>
                  <h4 className="font-display font-semibold mb-2">{item.title}</h4>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                  {index < 6 && (
                    <div className="hidden md:block absolute left-full top-6 w-8 h-px bg-gradient-to-r from-primary/50 to-secondary/50"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Live Tournaments Preview */}
      {liveTournaments.length > 0 && (
        <section className="py-20 px-4">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="font-display font-bold text-3xl md:text-4xl mb-4">
                  Live <span className="text-primary">Tournaments</span>
                </h2>
                <p className="text-muted-foreground">See what's happening right now</p>
              </div>
              <Link href="/tournaments?status=live">
                <Button variant="ghost" className="text-primary hover:text-primary/80 font-semibold" data-testid="button-view-all-live">
                  View All <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveTournaments.slice(0, 3).map((tournament) => (
                <Link key={tournament.id} href={`/tournaments/${tournament.id}`}>
                  <GlassCard className="tournament-card cursor-pointer" hover neonGlow="blue">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-accent rounded-full animate-pulse"></div>
                        <span className="text-accent text-sm font-semibold">LIVE</span>
                      </div>
                      <span className="text-muted-foreground text-sm">{tournament.expectedParticipants} teams</span>
                    </div>
                    <h3 className="font-display font-bold text-xl mb-2">{tournament.name}</h3>
                    <p className="text-muted-foreground text-sm mb-4">
                      {disciplines.find(d => d.id === tournament.disciplineId)?.name || 'Unknown'} • Tournament
                    </p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Status: {tournament.status}</span>
                      <span className="text-primary font-semibold">View Details</span>
                    </div>
                  </GlassCard>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-16 px-4 border-t border-border">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-white" />
                </div>
                <span className="font-display font-bold text-xl">TournamentPro</span>
              </div>
              <p className="text-muted-foreground mb-6 max-w-md">
                The ultimate platform for creating and managing tournaments across sports and esports. 
                Join thousands of organizers worldwide.
              </p>
              <div className="flex space-x-4">
                <Button size="icon" variant="outline" className="w-10 h-10 hover:bg-primary hover:text-white" data-testid="button-social-twitter">
                  <span className="sr-only">Twitter</span>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84"/>
                  </svg>
                </Button>
                <Button size="icon" variant="outline" className="w-10 h-10 hover:bg-primary hover:text-white" data-testid="button-social-discord">
                  <span className="sr-only">Discord</span>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                  </svg>
                </Button>
                <Button size="icon" variant="outline" className="w-10 h-10 hover:bg-primary hover:text-white" data-testid="button-social-youtube">
                  <span className="sr-only">YouTube</span>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </Button>
              </div>
            </div>

            <div>
              <h4 className="font-display font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="/features"><span className="hover:text-primary transition-colors cursor-pointer">Features</span></Link></li>
                <li><Link href="/pricing"><span className="hover:text-primary transition-colors cursor-pointer">Pricing</span></Link></li>
                <li><Link href="/api"><span className="hover:text-primary transition-colors cursor-pointer">API</span></Link></li>
                <li><Link href="/integrations"><span className="hover:text-primary transition-colors cursor-pointer">Integrations</span></Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="/help"><span className="hover:text-primary transition-colors cursor-pointer">Help Center</span></Link></li>
                <li><Link href="/contact"><span className="hover:text-primary transition-colors cursor-pointer">Contact</span></Link></li>
                <li><Link href="/status"><span className="hover:text-primary transition-colors cursor-pointer">Status</span></Link></li>
                <li><Link href="/community"><span className="hover:text-primary transition-colors cursor-pointer">Community</span></Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border pt-8 mt-12 flex flex-col md:flex-row items-center justify-between">
            <p className="text-muted-foreground text-sm">
              © 2024 TournamentPro. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm text-muted-foreground mt-4 md:mt-0">
              <Link href="/privacy"><span className="hover:text-primary transition-colors cursor-pointer">Privacy Policy</span></Link>
              <Link href="/terms"><span className="hover:text-primary transition-colors cursor-pointer">Terms of Service</span></Link>
              <Link href="/cookies"><span className="hover:text-primary transition-colors cursor-pointer">Cookie Policy</span></Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
