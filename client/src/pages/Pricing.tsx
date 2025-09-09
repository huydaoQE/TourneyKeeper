import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Check, 
  X, 
  Trophy, 
  Users, 
  Calendar,
  BarChart3,
  Crown,
  Star,
  Zap,
  Shield,
  Globe,
  ArrowRight
} from "lucide-react";
import { Link } from "wouter";

export default function Pricing() {
  const plans = [
    {
      name: "Starter",
      description: "Perfect for small tournaments and getting started",
      price: "Free",
      priceDetail: "Always",
      badge: null,
      features: [
        { text: "Up to 16 participants", included: true },
        { text: "1 tournament format", included: true },
        { text: "Basic bracket generation", included: true },
        { text: "Email support", included: true },
        { text: "Tournament branding", included: false },
        { text: "Advanced analytics", included: false },
        { text: "Custom domains", included: false },
        { text: "Priority support", included: false }
      ],
      cta: "Get Started",
      ctaLink: "/wizard",
      popular: false
    },
    {
      name: "Pro",
      description: "For serious organizers running regular tournaments",
      price: "$29",
      priceDetail: "per month",
      badge: "Most Popular",
      features: [
        { text: "Up to 128 participants", included: true },
        { text: "All tournament formats", included: true },
        { text: "Advanced bracket management", included: true },
        { text: "Tournament branding", included: true },
        { text: "Analytics dashboard", included: true },
        { text: "Email & chat support", included: true },
        { text: "Custom domains", included: false },
        { text: "Priority support", included: false }
      ],
      cta: "Start Pro Trial",
      ctaLink: "/wizard",
      popular: true
    },
    {
      name: "Enterprise",
      description: "For large organizations and professional events",
      price: "$99",
      priceDetail: "per month",
      badge: "Advanced",
      features: [
        { text: "Unlimited participants", included: true },
        { text: "All tournament formats", included: true },
        { text: "Advanced bracket management", included: true },
        { text: "Full tournament branding", included: true },
        { text: "Advanced analytics", included: true },
        { text: "Custom domains", included: true },
        { text: "Priority support", included: true },
        { text: "API access", included: true }
      ],
      cta: "Contact Sales",
      ctaLink: "/support",
      popular: false
    }
  ];

  const faqs = [
    {
      question: "Can I change my plan at any time?",
      answer: "Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately and we'll prorate any charges."
    },
    {
      question: "What happens to my tournaments if I downgrade?",
      answer: "Your existing tournaments remain accessible, but new tournaments will be limited by your new plan's restrictions."
    },
    {
      question: "Do you offer refunds?",
      answer: "Yes, we offer a 30-day money-back guarantee for all paid plans. No questions asked."
    },
    {
      question: "Is there a limit on tournament duration?",
      answer: "No, tournaments can run as long as needed. There are no time-based restrictions on any plan."
    },
    {
      question: "Can I get help setting up my tournament?",
      answer: "Absolutely! Pro and Enterprise plans include setup assistance, and we have comprehensive guides for all users."
    }
  ];

  const additionalFeatures = [
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure & Reliable",
      description: "Enterprise-grade security with 99.9% uptime guarantee"
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Global Coverage",
      description: "Works worldwide with multi-timezone support"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Lightning Fast",
      description: "Optimized performance for real-time tournament updates"
    }
  ];

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-6 mb-16">
          <Badge variant="outline" className="px-4 py-2">
            <Crown className="w-4 h-4 mr-2" />
            Simple, Transparent Pricing
          </Badge>
          <h1 className="font-display font-bold text-4xl lg:text-6xl">
            Choose Your <span className="gradient-text">Tournament Plan</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            From small community events to professional esports tournaments, 
            we have a plan that scales with your needs. Start free, upgrade when you grow.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid lg:grid-cols-3 gap-8 mb-20">
          {plans.map((plan, index) => (
            <GlassCard 
              key={plan.name} 
              className={`relative p-8 ${plan.popular ? 'ring-2 ring-primary/20 scale-105' : ''}`}
            >
              {plan.badge && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
                  {plan.badge}
                </Badge>
              )}
              
              <div className="text-center space-y-4 mb-8">
                <h3 className="font-display font-bold text-2xl">{plan.name}</h3>
                <p className="text-muted-foreground">{plan.description}</p>
                
                <div className="space-y-2">
                  <div className="flex items-baseline justify-center space-x-2">
                    <span className="font-display font-bold text-4xl">{plan.price}</span>
                    <span className="text-muted-foreground">/{plan.priceDetail}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 mb-8">
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-center space-x-3">
                    {feature.included ? (
                      <Check className="w-5 h-5 text-primary flex-shrink-0" />
                    ) : (
                      <X className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    )}
                    <span className={feature.included ? '' : 'text-muted-foreground'}>
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>

              <Link href={plan.ctaLink}>
                <Button 
                  className={`w-full ${plan.popular ? 'bg-primary hover:bg-primary/90' : ''}`}
                  variant={plan.popular ? "default" : "outline"}
                  size="lg"
                  data-testid={`button-${plan.name.toLowerCase()}-plan`}
                >
                  {plan.cta}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </GlassCard>
          ))}
        </div>

        {/* Additional Features */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl mb-4">Included in All Plans</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Every plan comes with these essential features to ensure your tournaments run smoothly.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {additionalFeatures.map((feature, index) => (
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

        {/* FAQ Section */}
        <div className="mb-16">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-3xl mb-4">Frequently Asked Questions</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Got questions? We've got answers. Here are the most common questions about our pricing.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <GlassCard key={index} className="p-6">
                <h3 className="font-semibold text-lg mb-3">{faq.question}</h3>
                <p className="text-muted-foreground">{faq.answer}</p>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <GlassCard className="p-8 text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <Star className="w-16 h-16 text-primary mx-auto" />
            <div>
              <h2 className="font-display font-bold text-3xl mb-4">Still Have Questions?</h2>
              <p className="text-muted-foreground mb-6">
                Our team is here to help you choose the right plan and get started with your tournaments. 
                Reach out and we'll get back to you within 24 hours.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/support">
                <Button size="lg" data-testid="button-contact-support">
                  Contact Support
                </Button>
              </Link>
              <Link href="/wizard">
                <Button variant="outline" size="lg" data-testid="button-start-free">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}