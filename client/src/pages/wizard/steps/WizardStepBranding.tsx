import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { ImageUpload } from "@/components/ui/image-upload";
import { useWizardStore } from "@/lib/store";
import { useEffect, useState } from "react";
import { z } from "zod";
import { 
  PaintBucket, 
  Upload, 
  Plus, 
  X, 
  ExternalLink,
  Crown,
  Star,
  Award,
  Sparkles
} from "lucide-react";

const brandingSchema = z.object({
  primaryColor: z.string().optional(),
  logoUrl: z.string().url().optional().or(z.literal("")),
  bannerUrl: z.string().url().optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  customCss: z.string().optional(),
});

type BrandingForm = z.infer<typeof brandingSchema>;

const sponsorSchema = z.object({
  name: z.string().min(1, "Sponsor name is required"),
  logoUrl: z.string().url().optional().or(z.literal("")),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  tier: z.enum(["Title", "Gold", "Silver", "Bronze", "Partner"])
});

type SponsorForm = z.infer<typeof sponsorSchema>;

export function WizardStepBranding() {
  const { tournamentData, updateTournament, setValid } = useWizardStore();
  const [sponsors, setSponsors] = useState<Array<SponsorForm & { id: string }>>([]);
  const [showSponsorForm, setShowSponsorForm] = useState(false);

  const brandingForm = useForm<BrandingForm>({
    resolver: zodResolver(brandingSchema),
    defaultValues: {
      primaryColor: tournamentData.primaryColor || "#0ea5e9",
      logoUrl: tournamentData.logoUrl || "",
      bannerUrl: tournamentData.bannerUrl || "",
      imageUrl: tournamentData.imageUrl || "",
      customCss: tournamentData.customCss || "",
    }
  });

  const sponsorForm = useForm<SponsorForm>({
    resolver: zodResolver(sponsorSchema),
    defaultValues: {
      name: "",
      logoUrl: "",
      websiteUrl: "",
      tier: "Partner"
    }
  });

  const primaryColor = brandingForm.watch("primaryColor");
  const logoUrl = brandingForm.watch("logoUrl");
  const bannerUrl = brandingForm.watch("bannerUrl");
  const imageUrl = brandingForm.watch("imageUrl");
  const customCss = brandingForm.watch("customCss");

  // Sync form values with tournament data on mount
  useEffect(() => {
    brandingForm.reset({
      primaryColor: tournamentData.primaryColor || "#0ea5e9",
      logoUrl: tournamentData.logoUrl || "",
      bannerUrl: tournamentData.bannerUrl || "",
      imageUrl: tournamentData.imageUrl || "",
      customCss: tournamentData.customCss || "",
    });
  }, [tournamentData, brandingForm]);

  useEffect(() => {
    // Always valid - branding is optional
    setValid(true);
    
    // Update tournament data with all form values
    updateTournament({ 
      primaryColor,
      logoUrl: logoUrl || undefined,
      bannerUrl: bannerUrl || undefined,
      imageUrl: imageUrl || undefined,
      customCss: customCss || undefined,
    });
  }, [setValid, primaryColor, logoUrl, bannerUrl, imageUrl, customCss, updateTournament]);

  const addSponsor = (data: SponsorForm) => {
    const newSponsor = { 
      ...data, 
      id: `sponsor-${Date.now()}` 
    };
    setSponsors(prev => [...prev, newSponsor]);
    sponsorForm.reset();
    setShowSponsorForm(false);
  };

  const removeSponsor = (id: string) => {
    setSponsors(prev => prev.filter(s => s.id !== id));
  };

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'Title': return Crown;
      case 'Gold': return Award;
      case 'Silver': return Star;
      case 'Bronze': return Sparkles;
      default: return ExternalLink;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Title': return 'bg-purple-500/20 text-purple-600 border-purple-500/30';
      case 'Gold': return 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30';
      case 'Silver': return 'bg-gray-500/20 text-gray-600 border-gray-500/30';
      case 'Bronze': return 'bg-orange-500/20 text-orange-600 border-orange-500/30';
      default: return 'bg-blue-500/20 text-blue-600 border-blue-500/30';
    }
  };

  return (
    <div className="space-y-6">
      {/* Branding Section */}
      <GlassCard className="p-6">
        <h3 className="font-display font-bold text-xl mb-4 flex items-center">
          <PaintBucket className="w-5 h-5 mr-2" />
          Tournament Branding
        </h3>
        
        <Form {...brandingForm}>
          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={brandingForm.control}
                name="primaryColor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Color</FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <Input 
                          type="color"
                          className="w-16 h-10 p-1 rounded cursor-pointer"
                          {...field}
                          data-testid="input-primary-color"
                        />
                        <Input 
                          placeholder="#0ea5e9"
                          {...field}
                          data-testid="input-primary-color-text"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={brandingForm.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <ImageUpload
                        label="Tournament Image"
                        placeholder="https://example.com/tournament-image.jpg"
                        value={field.value}
                        onChange={field.onChange}
                        data-testid="input-tournament-image"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={brandingForm.control}
                name="logoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <ImageUpload
                        label="Tournament Logo"
                        placeholder="https://example.com/logo.png"
                        value={field.value}
                        onChange={field.onChange}
                        data-testid="input-logo-url"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={brandingForm.control}
                name="bannerUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <ImageUpload
                        label="Banner Image"
                        placeholder="https://example.com/banner.jpg"
                        value={field.value}
                        onChange={field.onChange}
                        data-testid="input-banner-url"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={brandingForm.control}
              name="customCss"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custom CSS (Advanced)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Add custom CSS to further customize your tournament..."
                      rows={4}
                      {...field}
                      data-testid="textarea-custom-css"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </GlassCard>

      {/* Sponsors Section */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-xl flex items-center">
            <Star className="w-5 h-5 mr-2" />
            Sponsors
          </h3>
          <Button 
            onClick={() => setShowSponsorForm(true)}
            disabled={showSponsorForm}
            data-testid="button-add-sponsor"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Sponsor
          </Button>
        </div>

        {/* Sponsor Form */}
        {showSponsorForm && (
          <GlassCard className="p-4 mb-4 border-dashed border-2">
            <Form {...sponsorForm}>
              <form onSubmit={sponsorForm.handleSubmit(addSponsor)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={sponsorForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sponsor Name *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., TechCorp Inc."
                            {...field}
                            data-testid="input-sponsor-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={sponsorForm.control}
                    name="tier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sponsorship Tier</FormLabel>
                        <FormControl>
                          <select 
                            className="w-full p-2 border rounded-md"
                            {...field}
                            data-testid="select-sponsor-tier"
                          >
                            <option value="Title">Title Sponsor</option>
                            <option value="Gold">Gold Sponsor</option>
                            <option value="Silver">Silver Sponsor</option>
                            <option value="Bronze">Bronze Sponsor</option>
                            <option value="Partner">Partner</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={sponsorForm.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Logo URL</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com/sponsor-logo.png"
                            {...field}
                            data-testid="input-sponsor-logo"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={sponsorForm.control}
                    name="websiteUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Website URL</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com"
                            {...field}
                            data-testid="input-sponsor-website"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Button type="submit" data-testid="button-save-sponsor">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Sponsor
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => {
                      setShowSponsorForm(false);
                      sponsorForm.reset();
                    }}
                    data-testid="button-cancel-sponsor"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          </GlassCard>
        )}

        {/* Sponsors List */}
        {sponsors.length > 0 ? (
          <div className="space-y-3">
            {sponsors.map((sponsor) => {
              const TierIcon = getTierIcon(sponsor.tier);
              return (
                <div key={sponsor.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <TierIcon className="w-5 h-5" />
                    <div>
                      <div className="font-semibold">{sponsor.name}</div>
                      <Badge className={getTierColor(sponsor.tier)}>
                        {sponsor.tier}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {sponsor.websiteUrl && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => window.open(sponsor.websiteUrl, '_blank')}
                        data-testid={`button-visit-${sponsor.id}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    )}
                    <Button 
                      size="sm" 
                      variant="destructive"
                      onClick={() => removeSponsor(sponsor.id)}
                      data-testid={`button-remove-${sponsor.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-8">
            No sponsors added yet. Click "Add Sponsor" to get started.
          </p>
        )}
      </GlassCard>
    </div>
  );
}