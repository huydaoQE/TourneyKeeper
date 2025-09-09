import { Navigation } from "@/components/layout/Navigation";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useWizardStore } from "@/lib/store";
import { useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Save, Trophy, Rocket, LogIn } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import { WizardStepGeneral } from "./steps/WizardStepGeneral";
import { WizardStepDiscipline } from "./steps/WizardStepDiscipline";
import { WizardStepFormat } from "./steps/WizardStepFormat";
import { WizardStepParticipants } from "./steps/WizardStepParticipants";
import { WizardStepReview } from "./steps/WizardStepReview";
import { WizardStepBranding } from "./steps/WizardStepBranding";
import { WizardStepLaunch } from "./steps/WizardStepLaunch";

const STEP_TITLES = [
  "General Information",
  "Choose Discipline", 
  "Tournament Format",
  "Add Participants",
  "Review Settings",
  "Branding & Sponsors",
  "Launch Tournament"
];

const STEP_DESCRIPTIONS = [
  "Basic tournament details and scheduling",
  "Select the sport or esport for your tournament", 
  "Configure tournament structure and rules",
  "Add teams and manage registration",
  "Confirm all tournament settings",
  "Customize appearance and add sponsors",
  "Publish and start your tournament"
];

export default function TournamentWizard() {
  const { 
    currentStep, 
    tournamentData, 
    isValid, 
    setStep, 
    nextStep, 
    prevStep, 
    reset,
    updateTournament 
  } = useWizardStore();
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [showAuthDialog, setShowAuthDialog] = useState(false);

  // Check authentication when component loads
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setShowAuthDialog(true);
    }
  }, [isAuthenticated, isLoading]);

  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  const handleBackToHome = () => {
    setLocation('/');
  };

  const createTournamentMutation = useMutation({
    mutationFn: api.tournaments.create,
    onSuccess: (tournament) => {
      updateTournament({ id: tournament.id });
      toast({
        title: "Tournament Created",
        description: "Your tournament has been saved successfully!"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/v1/tournaments"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create tournament. Please try again.",
        variant: "destructive"
      });
      console.error("Tournament creation error:", error);
    }
  });

  const updateTournamentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.tournaments.update(id, data),
    onSuccess: () => {
      toast({
        title: "Tournament Updated",
        description: "Your changes have been saved."
      });
    }
  });

  const handleNext = async () => {
    if (!isValid) return;
    
    // Save draft at each step
    if (currentStep > 0 && tournamentData.name) {
      try {
        if (tournamentData.id) {
          await updateTournamentMutation.mutateAsync({
            id: tournamentData.id,
            data: tournamentData
          });
        } else {
          // Ensure all required fields are present
          const completeData = {
            ...tournamentData,
            organizerId: tournamentData.organizerId || "temp-organizer-id", // TODO: Replace with actual user ID
            disciplineId: tournamentData.disciplineId || "",
            formatType: tournamentData.formatType || "PLAYOFF",
            name: tournamentData.name || "Untitled Tournament"
          };
          await createTournamentMutation.mutateAsync(completeData as any);
        }
      } catch (error: any) {
        // Check if it's a 404 error (tournament not found)
        if (error?.message?.includes('Tournament not found') || error?.status === 404 || error?.response?.status === 404) {
          // Clear the invalid tournament ID and retry with creation
          updateTournament({ id: undefined });
          try {
            const completeData = {
              ...tournamentData,
              id: undefined, // Remove the invalid ID
              organizerId: tournamentData.organizerId || "temp-organizer-id",
              disciplineId: tournamentData.disciplineId || "",
              formatType: tournamentData.formatType || "PLAYOFF",
              name: tournamentData.name || "Untitled Tournament"
            };
            await createTournamentMutation.mutateAsync(completeData as any);
          } catch (retryError) {
            // If retry also fails, show error and return
            toast({
              title: "Error",
              description: "Failed to save tournament. Please try again.",
              variant: "destructive"
            });
            return;
          }
        } else {
          // For other errors, show error and return
          toast({
            title: "Error", 
            description: "Failed to save tournament. Please try again.",
            variant: "destructive"
          });
          return;
        }
      }
    }
    
    if (currentStep < 6) {
      nextStep();
    } else {
      // Final step - redirect to tournament detail and reset wizard
      if (tournamentData.id) {
        reset(); // Clear wizard data for next tournament creation
        setLocation(`/tournaments/${tournamentData.id}`);
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      prevStep();
    } else {
      setLocation("/");
    }
  };

  const handleStepClick = (step: number) => {
    if (step <= currentStep) {
      setStep(step);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <WizardStepGeneral />;
      case 1: return <WizardStepDiscipline />;
      case 2: return <WizardStepFormat />;
      case 3: return <WizardStepParticipants />;
      case 4: return <WizardStepReview />;
      case 5: return <WizardStepBranding />;
      case 6: return <WizardStepLaunch />;
      default: return <WizardStepGeneral />;
    }
  };

  const progress = ((currentStep + 1) / 7) * 100;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="font-display font-bold text-4xl md:text-5xl mb-4">
              Create Your <span className="gradient-text">Tournament</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              {STEP_DESCRIPTIONS[currentStep]}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted-foreground">
                Step {currentStep + 1} of 7
              </span>
              <span className="text-sm text-muted-foreground">
                {Math.round(progress)}% Complete
              </span>
            </div>
            <Progress value={progress} className="h-2 mb-6" />
            
            {/* Step Indicators */}
            <div className="grid grid-cols-7 gap-2">
              {STEP_TITLES.map((title, index) => (
                <button
                  key={index}
                  onClick={() => handleStepClick(index)}
                  className={`wizard-step p-2 text-center rounded-lg transition-all duration-300 ${
                    index === currentStep 
                      ? 'bg-primary text-primary-foreground neon-glow active' 
                      : index < currentStep
                      ? 'bg-secondary/20 text-secondary cursor-pointer hover:bg-secondary/30'
                      : 'bg-muted/20 text-muted-foreground cursor-not-allowed'
                  }`}
                  disabled={index > currentStep}
                  data-testid={`step-indicator-${index}`}
                >
                  <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                    index === currentStep 
                      ? 'bg-primary-foreground text-primary' 
                      : index < currentStep
                      ? 'bg-secondary text-secondary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {index === 6 ? (
                      <Rocket className="w-4 h-4" />
                    ) : (
                      <span className="text-xs font-bold">{index}</span>
                    )}
                  </div>
                  <span className="text-xs font-medium hidden md:block">
                    {title}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Step Content */}
          <GlassCard className="mb-8">
            <div className="mb-6">
              <h2 className="font-display font-bold text-2xl mb-2">
                {STEP_TITLES[currentStep]}
              </h2>
              <p className="text-muted-foreground">
                {STEP_DESCRIPTIONS[currentStep]}
              </p>
            </div>
            
            {renderStep()}
          </GlassCard>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              data-testid="button-wizard-previous"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {currentStep === 0 ? 'Cancel' : 'Previous'}
            </Button>

            <div className="flex items-center space-x-4">
              {currentStep > 0 && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    if (tournamentData.id) {
                      setLocation(`/organizer/console/${tournamentData.id}`);
                    }
                  }}
                  disabled={!tournamentData.id}
                  data-testid="button-save-draft"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save Draft
                </Button>
              )}
              
              <Button
                onClick={handleNext}
                disabled={!isValid || createTournamentMutation.isPending || updateTournamentMutation.isPending}
                className={currentStep === 6 ? 
                  "bg-gradient-to-r from-primary to-secondary text-primary-foreground neon-glow" : 
                  ""
                }
                data-testid="button-wizard-next"
              >
                {createTournamentMutation.isPending || updateTournamentMutation.isPending ? (
                  "Saving..."
                ) : currentStep === 6 ? (
                  <>
                    <Trophy className="w-4 h-4 mr-2" />
                    Launch Tournament
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Authentication Dialog */}
      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LogIn className="w-5 h-5" />
              Authentication Required
            </DialogTitle>
            <DialogDescription>
              You need to be signed in to create tournaments. Please log in to continue with your tournament creation.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 mt-4">
            <Button 
              onClick={handleLogin}
              className="w-full"
              data-testid="button-auth-dialog-login"
            >
              <LogIn className="w-4 h-4 mr-2" />
              Sign In with Replit
            </Button>
            <Button 
              variant="outline" 
              onClick={handleBackToHome}
              className="w-full"
              data-testid="button-auth-dialog-back"
            >
              Back to Home
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
