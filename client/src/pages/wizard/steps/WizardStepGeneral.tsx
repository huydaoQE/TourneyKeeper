import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useWizardStore } from "@/lib/store";
import { generalInfoSchema, type GeneralInfoForm } from "@/lib/validations";
import { useEffect, useCallback } from "react";

export function WizardStepGeneral() {
  const { tournamentData, updateTournament, setValid, setErrors } = useWizardStore();

  const form = useForm<GeneralInfoForm>({
    resolver: zodResolver(generalInfoSchema),
    defaultValues: {
      name: tournamentData.name || "",
      slogan: tournamentData.slogan || "",
      description: tournamentData.description || "Join us for an exciting tournament where skill meets passion! Compete with the best players, showcase your abilities, and fight for glory. Prizes and recognition await the champions. May the best team win!",
      location: tournamentData.location || "",
      timezone: tournamentData.timezone || "UTC+0",
      expectedParticipants: tournamentData.expectedParticipants || null
    }
  });

  const watchedValues = form.watch();

  // Memoize validation function to prevent unnecessary re-renders
  const validateAndUpdate = useCallback(() => {
    const isValid = form.formState.isValid && watchedValues.name?.length > 0;
    setValid(isValid);
    setErrors(form.formState.errors as any);
  }, [form.formState.isValid, form.formState.errors, watchedValues.name, setValid, setErrors]);

  // Handle form validation
  useEffect(() => {
    validateAndUpdate();
  }, [validateAndUpdate]);

  // Handle store updates - separate effect to avoid loops
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      updateTournament(watchedValues);
    }, 100); // Small debounce to prevent rapid updates
    
    return () => clearTimeout(timeoutId);
  }, [watchedValues.name, watchedValues.slogan, watchedValues.description, watchedValues.location, watchedValues.timezone, watchedValues.expectedParticipants, updateTournament]);

  const timezones = [
    "UTC+0", "UTC+1", "UTC+2", "UTC+3", "UTC+4", "UTC+5", "UTC+6", "UTC+7", 
    "UTC+8", "UTC+9", "UTC+10", "UTC+11", "UTC+12", 
    "UTC-1", "UTC-2", "UTC-3", "UTC-4", "UTC-5", "UTC-6", "UTC-7", "UTC-8", "UTC-9", "UTC-10", "UTC-11"
  ];

  return (
    <Form {...form}>
      <form className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tournament Name *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g., Spring Championship 2024"
                    {...field}
                    data-testid="input-tournament-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="slogan"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tournament Slogan</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g., Battle for Glory"
                    {...field}
                    data-testid="input-tournament-slogan"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe your tournament, rules, prizes, and what makes it special..."
                  className="min-h-[100px]"
                  {...field}
                  data-testid="textarea-tournament-description"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Location</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g., New York, NY or Online"
                    {...field}
                    data-testid="input-tournament-location"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="timezone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Timezone</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-tournament-timezone">
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {timezones.map(tz => (
                      <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="expectedParticipants"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Expected Participants</FormLabel>
                <FormControl>
                  <Input 
                    type="number"
                    placeholder="e.g., 16"
                    {...field}
                    onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    data-testid="input-expected-participants"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </form>
    </Form>
  );
}
