import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useWizardStore } from "@/lib/store";
import { schedulingSchema, type SchedulingForm } from "@/lib/validations";
import { GlassCard } from "@/components/ui/glass-card";
import { Calendar, Clock, Settings } from "lucide-react";
import { useEffect, useCallback } from "react";

export function WizardStepAdditionalSetup() {
  const { tournamentData, updateTournament, setValid, setErrors } = useWizardStore();

  const form = useForm<SchedulingForm>({
    resolver: zodResolver(schedulingSchema),
    defaultValues: {
      regStart: tournamentData.regStart ? (typeof tournamentData.regStart === 'string' ? new Date(tournamentData.regStart) : tournamentData.regStart) : undefined,
      regEnd: tournamentData.regEnd ? (typeof tournamentData.regEnd === 'string' ? new Date(tournamentData.regEnd) : tournamentData.regEnd) : undefined,
      startsAt: tournamentData.startsAt ? (typeof tournamentData.startsAt === 'string' ? new Date(tournamentData.startsAt) : tournamentData.startsAt) : undefined,
      visibility: tournamentData.visibility || "PUBLIC",
      registrationMode: tournamentData.registrationMode || "OPEN"
    }
  });

  const watchedValues = form.watch();

  // Memoize validation function
  const validateForm = useCallback(() => {
    const isValid = form.formState.isValid;
    setValid(isValid);
    setErrors(form.formState.errors as any);
  }, [form.formState.isValid, form.formState.errors, setValid, setErrors]);

  // Handle form validation
  useEffect(() => {
    validateForm();
  }, [validateForm]);

  // Handle store updates with debouncing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      updateTournament({
        regStart: watchedValues.regStart?.toISOString(),
        regEnd: watchedValues.regEnd?.toISOString(),
        startsAt: watchedValues.startsAt?.toISOString(),
        visibility: watchedValues.visibility,
        registrationMode: watchedValues.registrationMode
      });
    }, 100);
    
    return () => clearTimeout(timeoutId);
  }, [watchedValues, updateTournament]);

  // Helper to format datetime-local input value
  const formatDateTimeLocal = (date: Date | undefined) => {
    if (!date) return "";
    const offset = date.getTimezoneOffset() * 60000;
    const localTime = new Date(date.getTime() - offset);
    return localTime.toISOString().slice(0, 16);
  };

  // Helper to parse datetime-local input value
  const parseDateTimeLocal = (value: string) => {
    return value ? new Date(value) : undefined;
  };

  return (
    <Form {...form}>
      <form className="space-y-8">
        {/* Time Management */}
        <GlassCard className="p-6">
          <h3 className="font-display font-semibold text-lg mb-6 flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-primary" />
            Time Management
          </h3>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Registration Start */}
              <FormField
                control={form.control}
                name="regStart"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Registration Start</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        value={formatDateTimeLocal(field.value)}
                        onChange={(e) => field.onChange(parseDateTimeLocal(e.target.value))}
                        data-testid="input-reg-start"
                      />
                    </FormControl>
                    <div className="text-sm text-muted-foreground">
                      When teams can start registering
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Registration End */}
              <FormField
                control={form.control}
                name="regEnd"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Registration End</FormLabel>
                    <FormControl>
                      <Input
                        type="datetime-local"
                        value={formatDateTimeLocal(field.value)}
                        onChange={(e) => field.onChange(parseDateTimeLocal(e.target.value))}
                        data-testid="input-reg-end"
                      />
                    </FormControl>
                    <div className="text-sm text-muted-foreground">
                      Registration deadline
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Tournament Start */}
            <FormField
              control={form.control}
              name="startsAt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tournament Start</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      value={formatDateTimeLocal(field.value)}
                      onChange={(e) => field.onChange(parseDateTimeLocal(e.target.value))}
                      data-testid="input-tournament-start"
                    />
                  </FormControl>
                  <div className="text-sm text-muted-foreground">
                    When the tournament matches will begin
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </GlassCard>

        {/* Tournament Settings */}
        <GlassCard className="p-6">
          <h3 className="font-display font-semibold text-lg mb-6 flex items-center">
            <Settings className="w-5 h-5 mr-2 text-secondary" />
            Tournament Settings
          </h3>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Visibility */}
              <FormField
                control={form.control}
                name="visibility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tournament Visibility</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-visibility">
                          <SelectValue placeholder="Select visibility" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="PUBLIC">Public - Anyone can find and view</SelectItem>
                        <SelectItem value="UNLISTED">Unlisted - Only with direct link</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Registration Mode */}
              <FormField
                control={form.control}
                name="registrationMode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Registration Mode</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-registration-mode">
                          <SelectValue placeholder="Select registration mode" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="OPEN">Open - Anyone can register</SelectItem>
                        <SelectItem value="INVITE_CODE">Invite Only - Requires invite code</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </GlassCard>

        {/* Expected Timeline */}
        <GlassCard className="p-6">
          <h3 className="font-display font-semibold text-lg mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-accent" />
            Expected Timeline
          </h3>
          
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg border bg-muted/50">
                <div className="font-medium text-muted-foreground mb-1">Registration Phase</div>
                <div className="text-xs text-muted-foreground">
                  {watchedValues.regStart && watchedValues.regEnd
                    ? `${Math.ceil((new Date(watchedValues.regEnd).getTime() - new Date(watchedValues.regStart).getTime()) / (1000 * 60 * 60 * 24))} days`
                    : "Not set"}
                </div>
              </div>
              
              <div className="p-4 rounded-lg border bg-muted/50">
                <div className="font-medium text-muted-foreground mb-1">Prep Time</div>
                <div className="text-xs text-muted-foreground">
                  {watchedValues.regEnd && watchedValues.startsAt
                    ? `${Math.ceil((new Date(watchedValues.startsAt).getTime() - new Date(watchedValues.regEnd).getTime()) / (1000 * 60 * 60 * 24))} days`
                    : "Not set"}
                </div>
              </div>
              
              <div className="p-4 rounded-lg border bg-muted/50">
                <div className="font-medium text-muted-foreground mb-1">Tournament Duration</div>
                <div className="text-xs text-muted-foreground">
                  Estimated based on format
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </form>
    </Form>
  );
}