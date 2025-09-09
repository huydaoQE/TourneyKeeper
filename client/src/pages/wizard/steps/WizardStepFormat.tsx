import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useWizardStore } from "@/lib/store";
import { formatSchema, type FormatForm } from "@/lib/validations";
import { GlassCard } from "@/components/ui/glass-card";
import { Trophy, Users, Target } from "lucide-react";
import { useEffect, useCallback } from "react";

export function WizardStepFormat() {
  const { tournamentData, updateTournament, setValid, setErrors } = useWizardStore();

  const form = useForm<FormatForm>({
    resolver: zodResolver(formatSchema),
    defaultValues: {
      formatType: tournamentData.formatType || undefined,
      settingsJson: {
        bestOf: 1,
        thirdPlace: false,
        groupSize: 4,
        advanceCount: 2,
        rounds: 5,
        ...(tournamentData.settingsJson as any)
      }
    }
  });

  const watchedValues = form.watch();
  const selectedFormat = form.watch("formatType");

  // Memoize validation function
  const validateForm = useCallback(() => {
    const isValid = form.formState.isValid && selectedFormat !== undefined;
    setValid(isValid);
    setErrors(form.formState.errors as any);
  }, [form.formState.isValid, form.formState.errors, selectedFormat, setValid, setErrors]);

  // Handle form validation
  useEffect(() => {
    validateForm();
  }, [validateForm]);

  // Handle store updates - separate effect with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (selectedFormat) {
        updateTournament({
          formatType: watchedValues.formatType,
          settingsJson: watchedValues.settingsJson
        });
      }
    }, 100);
    
    return () => clearTimeout(timeoutId);
  }, [selectedFormat, watchedValues.formatType, watchedValues.settingsJson, updateTournament]);

  const formatDescriptions = {
    PLAYOFF: "Single or double elimination bracket. Teams are eliminated after losing.",
    GROUP: "Round-robin groups followed by knockout stages. Teams play everyone in their group.",
    SWISS: "Each round pairs teams with similar records. No elimination until the end."
  };

  return (
    <Form {...form}>
      <form className="space-y-8">
        {/* Format Selection */}
        <FormField
          control={form.control}
          name="formatType"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-lg font-display font-semibold">Tournament Format</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  value={field.value}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4"
                >
                  <div>
                    <RadioGroupItem value="PLAYOFF" id="playoff" className="peer sr-only" />
                    <Label
                      htmlFor="playoff"
                      className="cursor-pointer"
                      data-testid="format-playoff"
                    >
                      <GlassCard className="p-6 hover:neon-glow transition-all duration-300 peer-checked:ring-2 peer-checked:ring-primary peer-checked:neon-glow">
                        <div className="text-center">
                          <Trophy className="w-12 h-12 text-primary mx-auto mb-4" />
                          <h3 className="font-display font-bold text-lg mb-2">Playoff</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            {formatDescriptions.PLAYOFF}
                          </p>
                          <div className="text-xs text-muted-foreground">
                            Best for: 8-64 teams
                          </div>
                        </div>
                      </GlassCard>
                    </Label>
                  </div>

                  <div>
                    <RadioGroupItem value="GROUP" id="group" className="peer sr-only" />
                    <Label
                      htmlFor="group"
                      className="cursor-pointer"
                      data-testid="format-group"
                    >
                      <GlassCard className="p-6 hover:neon-glow-purple transition-all duration-300 peer-checked:ring-2 peer-checked:ring-secondary peer-checked:neon-glow-purple">
                        <div className="text-center">
                          <Users className="w-12 h-12 text-secondary mx-auto mb-4" />
                          <h3 className="font-display font-bold text-lg mb-2">Groups</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            {formatDescriptions.GROUP}
                          </p>
                          <div className="text-xs text-muted-foreground">
                            Best for: 12-32 teams
                          </div>
                        </div>
                      </GlassCard>
                    </Label>
                  </div>

                  <div>
                    <RadioGroupItem value="SWISS" id="swiss" className="peer sr-only" />
                    <Label
                      htmlFor="swiss"
                      className="cursor-pointer"
                      data-testid="format-swiss"
                    >
                      <GlassCard className="p-6 hover:neon-glow-red transition-all duration-300 peer-checked:ring-2 peer-checked:ring-accent peer-checked:neon-glow-red">
                        <div className="text-center">
                          <Target className="w-12 h-12 text-accent mx-auto mb-4" />
                          <h3 className="font-display font-bold text-lg mb-2">Swiss</h3>
                          <p className="text-sm text-muted-foreground mb-4">
                            {formatDescriptions.SWISS}
                          </p>
                          <div className="text-xs text-muted-foreground">
                            Best for: 16+ teams
                          </div>
                        </div>
                      </GlassCard>
                    </Label>
                  </div>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Format-Specific Settings */}
        {selectedFormat && (
          <GlassCard className="p-6">
            <h3 className="font-display font-semibold text-lg mb-4">Format Settings</h3>
            
            <div className="space-y-6">
              {/* Best Of Setting */}
              <FormField
                control={form.control}
                name="settingsJson.bestOf"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Best Of</FormLabel>
                    <FormControl>
                      <div className="flex space-x-4">
                        {[1, 3, 5, 7].map(value => (
                          <Label
                            key={value}
                            className={`cursor-pointer px-4 py-2 rounded border transition-colors ${
                              field.value === value 
                                ? 'bg-primary text-primary-foreground border-primary' 
                                : 'border-border hover:bg-muted'
                            }`}
                          >
                            <input
                              type="radio"
                              value={value}
                              checked={field.value === value}
                              onChange={() => field.onChange(value)}
                              className="sr-only"
                              data-testid={`best-of-${value}`}
                            />
                            Bo{value}
                          </Label>
                        ))}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Third Place Match (Playoff only) */}
              {selectedFormat === 'PLAYOFF' && (
                <FormField
                  control={form.control}
                  name="settingsJson.thirdPlace"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between">
                      <div className="space-y-0.5">
                        <FormLabel>Third Place Match</FormLabel>
                        <div className="text-sm text-muted-foreground">
                          Include a match for 3rd place between semifinal losers
                        </div>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-third-place"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}

              {/* Group Settings */}
              {selectedFormat === 'GROUP' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="settingsJson.groupSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teams per Group</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="3"
                            max="8"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value))}
                            data-testid="input-group-size"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="settingsJson.advanceCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Teams Advancing per Group</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            max="4"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value))}
                            data-testid="input-advance-count"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Swiss Settings */}
              {selectedFormat === 'SWISS' && (
                <FormField
                  control={form.control}
                  name="settingsJson.rounds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Number of Rounds</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="3"
                          max="15"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                          data-testid="input-swiss-rounds"
                        />
                      </FormControl>
                      <div className="text-sm text-muted-foreground mt-1">
                        Recommended: 5-7 rounds for most tournaments
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
          </GlassCard>
        )}
      </form>
    </Form>
  );
}
