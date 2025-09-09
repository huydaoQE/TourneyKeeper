import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  Clock, 
  HelpCircle,
  BookOpen,
  Video,
  Search,
  Send,
  Users,
  Star,
  CheckCircle,
  ArrowRight
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";

const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  type: z.enum(["general", "technical", "billing", "feature"])
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function Support() {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      type: "general"
    }
  });

  const onSubmit = (data: ContactFormData) => {
    console.log("Contact form submitted:", data);
    setIsSubmitted(true);
    form.reset();
  };

  const supportChannels = [
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Live Chat",
      description: "Get instant help during business hours",
      availability: "Mon-Fri, 9AM-6PM EST",
      action: "Start Chat",
      actionType: "default" as const
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: "Email Support",
      description: "Send us a detailed message",
      availability: "Response within 24 hours",
      action: "Send Email",
      actionType: "outline" as const
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: "Phone Support",
      description: "Talk to our support team directly",
      availability: "Pro & Enterprise plans only",
      action: "Call Now",
      actionType: "outline" as const
    }
  ];

  const resources = [
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: "Documentation",
      description: "Comprehensive guides and tutorials for every feature",
      link: "#",
      linkText: "Browse Docs"
    },
    {
      icon: <Video className="w-8 h-8" />,
      title: "Video Tutorials",
      description: "Step-by-step video guides for common tasks",
      link: "#",
      linkText: "Watch Videos"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Community Forum",
      description: "Connect with other organizers and share experiences",
      link: "#",
      linkText: "Join Community"
    }
  ];

  const faqs = [
    {
      category: "Getting Started",
      questions: [
        {
          q: "How do I create my first tournament?",
          a: "Use our tournament wizard to set up your event in minutes. Just click 'Create Tournament' and follow the guided steps."
        },
        {
          q: "What tournament formats are supported?",
          a: "We support Playoff (single/double elimination), Group stage (round-robin), and Swiss system tournaments."
        }
      ]
    },
    {
      category: "Managing Tournaments",
      questions: [
        {
          q: "How do I add participants to my tournament?",
          a: "Go to the Participants tab in your tournament console. You can invite teams via email or let them register directly."
        },
        {
          q: "Can I customize the tournament bracket?",
          a: "Yes! You can manually seed participants and customize bracket settings in the Seeding section."
        }
      ]
    },
    {
      category: "Billing & Plans",
      questions: [
        {
          q: "Can I change my plan at any time?",
          a: "Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately."
        },
        {
          q: "Do you offer refunds?",
          a: "We offer a 30-day money-back guarantee for all paid plans."
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-6 mb-16">
          <Badge variant="outline" className="px-4 py-2">
            <HelpCircle className="w-4 h-4 mr-2" />
            Help & Support
          </Badge>
          <h1 className="font-display font-bold text-4xl lg:text-6xl">
            We're Here to <span className="gradient-text">Help</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Get the support you need to run successful tournaments. From quick questions 
            to detailed setup help, our team is ready to assist you.
          </p>
        </div>

        {/* Support Channels */}
        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {supportChannels.map((channel, index) => (
            <GlassCard key={index} className="p-6 text-center">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                {channel.icon}
              </div>
              <h3 className="font-semibold text-lg mb-2">{channel.title}</h3>
              <p className="text-muted-foreground text-sm mb-3">{channel.description}</p>
              <div className="flex items-center justify-center space-x-1 text-xs text-muted-foreground mb-4">
                <Clock className="w-3 h-3" />
                <span>{channel.availability}</span>
              </div>
              <Button 
                variant={channel.actionType} 
                size="sm" 
                className="w-full"
                data-testid={`button-${channel.action.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {channel.action}
              </Button>
            </GlassCard>
          ))}
        </div>

        {/* Contact Form & Resources */}
        <div className="grid lg:grid-cols-2 gap-12 mb-20">
          {/* Contact Form */}
          <GlassCard className="p-8">
            <div className="space-y-6">
              <div>
                <h2 className="font-display font-bold text-2xl mb-2">Send us a Message</h2>
                <p className="text-muted-foreground">
                  Have a specific question? Send us a detailed message and we'll get back to you.
                </p>
              </div>

              {isSubmitted ? (
                <div className="text-center space-y-4 py-8">
                  <CheckCircle className="w-16 h-16 text-primary mx-auto" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Message Sent!</h3>
                    <p className="text-muted-foreground">
                      Thanks for reaching out. We'll get back to you within 24 hours.
                    </p>
                  </div>
                  <Button 
                    onClick={() => setIsSubmitted(false)}
                    variant="outline"
                    data-testid="button-send-another"
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contact-name">Name</Label>
                      <Input
                        id="contact-name"
                        placeholder="Your name"
                        {...form.register("name")}
                        data-testid="input-contact-name"
                      />
                      {form.formState.errors.name && (
                        <p className="text-sm text-destructive">
                          {form.formState.errors.name.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-email">Email</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        placeholder="your@email.com"
                        {...form.register("email")}
                        data-testid="input-contact-email"
                      />
                      {form.formState.errors.email && (
                        <p className="text-sm text-destructive">
                          {form.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-type">Type</Label>
                    <select
                      id="contact-type"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                      {...form.register("type")}
                      data-testid="select-contact-type"
                    >
                      <option value="general">General Question</option>
                      <option value="technical">Technical Support</option>
                      <option value="billing">Billing Question</option>
                      <option value="feature">Feature Request</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-subject">Subject</Label>
                    <Input
                      id="contact-subject"
                      placeholder="Brief description of your question"
                      {...form.register("subject")}
                      data-testid="input-contact-subject"
                    />
                    {form.formState.errors.subject && (
                      <p className="text-sm text-destructive">
                        {form.formState.errors.subject.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      placeholder="Please provide as much detail as possible..."
                      className="min-h-[120px]"
                      {...form.register("message")}
                      data-testid="textarea-contact-message"
                    />
                    {form.formState.errors.message && (
                      <p className="text-sm text-destructive">
                        {form.formState.errors.message.message}
                      </p>
                    )}
                  </div>

                  <Button type="submit" className="w-full" data-testid="button-send-message">
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                </form>
              )}
            </div>
          </GlassCard>

          {/* Self-Help Resources */}
          <div className="space-y-6">
            <div>
              <h2 className="font-display font-bold text-2xl mb-2">Self-Help Resources</h2>
              <p className="text-muted-foreground">
                Find answers quickly with our comprehensive help resources.
              </p>
            </div>

            <div className="space-y-4">
              {resources.map((resource, index) => (
                <GlassCard key={index} className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
                      {resource.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-2">{resource.title}</h3>
                      <p className="text-muted-foreground text-sm mb-4">{resource.description}</p>
                      <Button variant="outline" size="sm" data-testid={`button-${resource.linkText.toLowerCase().replace(/\s+/g, '-')}`}>
                        {resource.linkText}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl mb-4">Frequently Asked Questions</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Quick answers to common questions. Can't find what you're looking for? Contact us directly.
            </p>
          </div>

          <div className="space-y-8">
            {faqs.map((category, categoryIndex) => (
              <div key={categoryIndex}>
                <h3 className="font-display font-bold text-xl mb-4">{category.category}</h3>
                <div className="space-y-4">
                  {category.questions.map((faq, faqIndex) => (
                    <GlassCard key={faqIndex} className="p-6">
                      <h4 className="font-semibold text-lg mb-3">{faq.q}</h4>
                      <p className="text-muted-foreground">{faq.a}</p>
                    </GlassCard>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Section */}
        <GlassCard className="p-8 text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-sm font-medium">All Systems Operational</span>
            </div>
            <div>
              <h2 className="font-display font-bold text-3xl mb-4">System Status</h2>
              <p className="text-muted-foreground mb-6">
                Our platform is running smoothly with 99.9% uptime. 
                Check our status page for real-time updates on all services.
              </p>
            </div>
            
            <Button variant="outline" size="lg" data-testid="button-status-page">
              View Status Page
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}