import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  PaintBucket, 
  Plus, 
  Edit, 
  ExternalLink, 
  Image, 
  Trophy, 
  Sparkles,
  Crown,
  X
} from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { sponsorSchema, type SponsorForm } from "@/lib/validations";
import type { LandingPage, Sponsor } from "@shared/schema";

interface ContentManagerProps {
  tournamentId: string;
}

export function ContentManager({ tournamentId }: ContentManagerProps) {
  const { toast } = useToast();
  const [showSponsorModal, setShowSponsorModal] = useState(false);

  const { data: landingPage } = useQuery<LandingPage>({
    queryKey: ["/api/v1/tournaments", tournamentId, "landing"],
    enabled: !!tournamentId
  });

  const { data: sponsors = [] } = useQuery<Sponsor[]>({
    queryKey: ["/api/v1/tournaments", tournamentId, "sponsors"],
    enabled: !!tournamentId
  });

  const generateLandingPageMutation = useMutation({
    mutationFn: () => api.landingPages.generate(tournamentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/v1/tournaments", tournamentId, "landing"] 
      });
      toast({
        title: "Landing Page Generated",
        description: "AI has generated your tournament landing page!"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate landing page.",
        variant: "destructive"
      });
    }
  });

  const addSponsorMutation = useMutation({
    mutationFn: (sponsor: SponsorForm) => api.sponsors.add(tournamentId, sponsor),
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/v1/tournaments", tournamentId, "sponsors"] 
      });
      setShowSponsorModal(false);
      toast({
        title: "Sponsor Added",
        description: "Sponsor has been added to your tournament."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add sponsor.",
        variant: "destructive"
      });
    }
  });

  const sponsorForm = useForm<SponsorForm>({
    resolver: zodResolver(sponsorSchema),
    defaultValues: {
      tier: "Bronze",
      name: "",
      logoUrl: "",
      link: ""
    }
  });

  const handleAddSponsor = (data: SponsorForm) => {
    addSponsorMutation.mutate(data);
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Title': return 'text-purple-400 border-purple-400';
      case 'Gold': return 'text-yellow-400 border-yellow-400';
      case 'Silver': return 'text-gray-400 border-gray-400';
      case 'Bronze': return 'text-orange-400 border-orange-400';
      default: return 'text-blue-400 border-blue-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Landing Page Section */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-display font-bold text-xl mb-2">Tournament Landing Page</h3>
            <p className="text-muted-foreground">
              Create a beautiful landing page for your tournament
            </p>
          </div>
          <div className="flex space-x-2">
            {landingPage && (
              <Button variant="outline" data-testid="button-preview-landing-page">
                <ExternalLink className="w-4 h-4 mr-2" />
                Preview
              </Button>
            )}
            <Button
              onClick={() => generateLandingPageMutation.mutate()}
              disabled={generateLandingPageMutation.isPending}
              className="bg-gradient-to-r from-primary to-secondary text-primary-foreground"
              data-testid="button-generate-landing-page"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {generateLandingPageMutation.isPending ? "Generating..." : 
               landingPage ? "Regenerate with AI" : "Generate with AI"}
            </Button>
          </div>
        </div>

        {landingPage ? (
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <h4 className="font-semibold mb-2">Current Landing Page</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Title</p>
                  <p className="font-medium">{(landingPage.contentJson as any)?.hero?.title || 'No title'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Status</p>
                  <p className="font-medium capitalize">{landingPage.status}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Last Updated</p>
                  <p className="font-medium">{new Date(landingPage.updatedAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Highlights</p>
                  <p className="font-medium">
                    {(landingPage.contentJson as any)?.highlights?.length || 0} items
                  </p>
                </div>
              </div>
            </div>
            
            <Button variant="outline" className="w-full" data-testid="button-edit-landing-page">
              <Edit className="w-4 h-4 mr-2" />
              Edit Landing Page Content
            </Button>
          </div>
        ) : (
          <div className="text-center py-12">
            <PaintBucket className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h4 className="font-display font-bold text-lg mb-2">No Landing Page Yet</h4>
            <p className="text-muted-foreground mb-4">
              Generate a professional landing page for your tournament using AI
            </p>
          </div>
        )}
      </GlassCard>

      {/* Branding Section */}
      <GlassCard className="p-6">
        <h3 className="font-display font-bold text-xl mb-6">Tournament Branding</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-4">Tournament Logo</h4>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Image className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground mb-4">Upload tournament logo</p>
              <Button variant="outline" data-testid="button-upload-logo">
                <Image className="w-4 h-4 mr-2" />
                Upload Logo
              </Button>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Banner Image</h4>
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Image className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground mb-4">Upload banner image</p>
              <Button variant="outline" data-testid="button-upload-banner">
                <Image className="w-4 h-4 mr-2" />
                Upload Banner
              </Button>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Sponsors Section */}
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-display font-bold text-xl mb-2">Tournament Sponsors</h3>
            <p className="text-muted-foreground">
              Add sponsors to support your tournament
            </p>
          </div>
          <Dialog open={showSponsorModal} onOpenChange={setShowSponsorModal}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-sponsor">
                <Plus className="w-4 h-4 mr-2" />
                Add Sponsor
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Tournament Sponsor</DialogTitle>
              </DialogHeader>
              <Form {...sponsorForm}>
                <form onSubmit={sponsorForm.handleSubmit(handleAddSponsor)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={sponsorForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sponsor Name *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Red Bull"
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
                          <FormLabel>Sponsor Tier *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-sponsor-tier">
                                <SelectValue placeholder="Select tier" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Title">Title Sponsor</SelectItem>
                              <SelectItem value="Gold">Gold</SelectItem>
                              <SelectItem value="Silver">Silver</SelectItem>
                              <SelectItem value="Bronze">Bronze</SelectItem>
                              <SelectItem value="Partner">Partner</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={sponsorForm.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Logo URL</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com/logo.png"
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
                    name="link"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Website URL</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://sponsor-website.com"
                            {...field}
                            data-testid="input-sponsor-link"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowSponsorModal(false)}
                      data-testid="button-cancel-sponsor"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={addSponsorMutation.isPending}
                      data-testid="button-submit-sponsor"
                    >
                      {addSponsorMutation.isPending ? "Adding..." : "Add Sponsor"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {sponsors.length > 0 ? (
          <div className="grid gap-4">
            {sponsors.map((sponsor) => (
              <div
                key={sponsor.id}
                className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                data-testid={`sponsor-item-${sponsor.id}`}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                    {sponsor.logoUrl ? (
                      <img 
                        src={sponsor.logoUrl} 
                        alt={sponsor.name}
                        className="w-10 h-10 object-contain rounded"
                      />
                    ) : (
                      <Crown className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold">{sponsor.name}</h4>
                    <p className={`text-sm border border-current px-2 py-1 rounded inline-block ${getTierColor(sponsor.tier)}`}>
                      {sponsor.tier}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {sponsor.link && (
                    <Button size="sm" variant="ghost" asChild>
                      <a href={sponsor.link} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" data-testid={`button-edit-sponsor-${sponsor.id}`}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="ghost" data-testid={`button-remove-sponsor-${sponsor.id}`}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Crown className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h4 className="font-display font-bold text-lg mb-2">No Sponsors Yet</h4>
            <p className="text-muted-foreground mb-4">
              Add sponsors to support your tournament and showcase their brands
            </p>
            <Button onClick={() => setShowSponsorModal(true)} data-testid="button-add-first-sponsor">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Sponsor
            </Button>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
