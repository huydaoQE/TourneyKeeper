import { useQuery } from "@tanstack/react-query";
import { useWizardStore } from "@/lib/store";
import { GlassCard } from "@/components/ui/glass-card";
import { Trophy, Gamepad2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Discipline } from "@shared/schema";

export function WizardStepDiscipline() {
  const { tournamentData, updateTournament, setValid } = useWizardStore();
  const [selectedDiscipline, setSelectedDiscipline] = useState(tournamentData.disciplineId || "");

  const { data: disciplines = [], isLoading } = useQuery<Discipline[]>({
    queryKey: ["/api/v1/disciplines"]
  });

  useEffect(() => {
    const isValid = selectedDiscipline.length > 0;
    setValid(isValid);
    updateTournament({ disciplineId: selectedDiscipline });
  }, [selectedDiscipline, setValid, updateTournament]);

  const sportDisciplines = disciplines.filter(d => d.category === 'SPORT');
  const esportDisciplines = disciplines.filter(d => d.category === 'ESPORT');

  const handleDisciplineSelect = (disciplineId: string) => {
    setSelectedDiscipline(disciplineId);
  };

  const getDisciplineImage = (name: string) => {
    const images = {
      'Football': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=300&h=200&fit=crop',
      'Basketball': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=300&h=200&fit=crop',
      'Volleyball': 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=300&h=200&fit=crop',
      'Tennis': 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=300&h=200&fit=crop',
      'Badminton': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=200&fit=crop',
      'Cricket': 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=300&h=200&fit=crop',
      'Rugby': 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=300&h=200&fit=crop',
      'Baseball': 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=300&h=200&fit=crop',
      'Pickleball': 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=200&fit=crop',
      'Golf': 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=300&h=200&fit=crop',
      'Dota 2': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=300&h=200&fit=crop',
      'League of Legends': 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=300&h=200&fit=crop',
      'Counter-Strike 2': 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=300&h=200&fit=crop',
      'Valorant': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=300&h=200&fit=crop',
      'Overwatch 2': 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=300&h=200&fit=crop',
      'FIFA': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=300&h=200&fit=crop',
      'Rocket League': 'https://images.unsplash.com/photo-1547036967-23d11aacaee0?w=300&h=200&fit=crop',
      'PUBG': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=300&h=200&fit=crop',
      'Fortnite': 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=300&h=200&fit=crop',
      'Apex Legends': 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=300&h=200&fit=crop'
    };
    return images[name as keyof typeof images] || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=200&fit=crop';
  };

  if (isLoading) {
    return (
      <div className="text-center py-16">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading disciplines...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Sports Section */}
      {sportDisciplines.length > 0 && (
        <div>
          <h3 className="font-display font-bold text-xl mb-4 flex items-center">
            <Trophy className="w-6 h-6 mr-2 text-primary" />
            Sports
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sportDisciplines.map((discipline) => (
              <button
                key={discipline.id}
                onClick={() => handleDisciplineSelect(discipline.id)}
                className="text-left"
                data-testid={`discipline-card-${discipline.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <GlassCard 
                  className={`p-0 overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 ${
                    selectedDiscipline === discipline.id 
                      ? 'ring-2 ring-primary neon-glow' 
                      : 'hover:neon-glow'
                  }`}
                >
                  <div className="aspect-video relative">
                    <img 
                      src={getDisciplineImage(discipline.name)}
                      alt={discipline.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-display font-bold text-lg mb-1">
                      {discipline.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Traditional Sport
                    </p>
                  </div>
                </GlassCard>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Esports Section */}
      {esportDisciplines.length > 0 && (
        <div>
          <h3 className="font-display font-bold text-xl mb-4 flex items-center">
            <Gamepad2 className="w-6 h-6 mr-2 text-secondary" />
            Esports
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {esportDisciplines.map((discipline) => (
              <button
                key={discipline.id}
                onClick={() => handleDisciplineSelect(discipline.id)}
                className="text-left"
                data-testid={`discipline-card-${discipline.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <GlassCard 
                  className={`p-0 overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 ${
                    selectedDiscipline === discipline.id 
                      ? 'ring-2 ring-secondary neon-glow-purple' 
                      : 'hover:neon-glow-purple'
                  }`}
                >
                  <div className="aspect-video relative">
                    <img 
                      src={getDisciplineImage(discipline.name)}
                      alt={discipline.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  </div>
                  <div className="p-4">
                    <h4 className="font-display font-bold text-lg mb-1">
                      {discipline.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Competitive Gaming
                    </p>
                  </div>
                </GlassCard>
              </button>
            ))}
          </div>
        </div>
      )}

      {disciplines.length === 0 && (
        <div className="text-center py-16">
          <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-display font-bold text-xl mb-2">No Disciplines Available</h3>
          <p className="text-muted-foreground">Please contact support to add disciplines.</p>
        </div>
      )}
    </div>
  );
}
