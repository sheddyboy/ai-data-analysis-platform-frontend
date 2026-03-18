"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Database,
  MessageSquare,
  BarChart3,
  Upload,
  Zap,
  Shield,
  ArrowRight,
  Check,
} from "lucide-react";

const features = [
  {
    icon: Upload,
    title: "Upload Any Dataset",
    description:
      "Support for CSV, Excel, and more. Simply drag and drop your files to get started.",
  },
  {
    icon: MessageSquare,
    title: "Natural Language Queries",
    description:
      "Ask questions in plain English. Our AI understands context and delivers precise answers.",
  },
  {
    icon: BarChart3,
    title: "Interactive Visualizations",
    description:
      "Automatically generate charts and graphs. Powered by Plotly for rich, interactive insights.",
  },
  {
    icon: Zap,
    title: "Real-time Streaming",
    description:
      "Watch your analysis unfold step by step. See the AI's reasoning process in real-time.",
  },
  {
    icon: Database,
    title: "Session Management",
    description:
      "Continue conversations across sessions. Your analysis history is always preserved.",
  },
  {
    icon: Shield,
    title: "Secure & Private",
    description:
      "Your data stays yours. Enterprise-grade security with full encryption at rest.",
  },
];

const stats = [
  { value: "10x", label: "Faster insights" },
  { value: "99.9%", label: "Uptime" },
  { value: "50+", label: "File formats" },
  { value: "24/7", label: "AI availability" },
];

const pricingTiers = [
  {
    name: "Free",
    price: "$0",
    description: "For individuals getting started",
    features: [
      "5 datasets",
      "100 queries/month",
      "Basic visualizations",
      "7-day history",
    ],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$29",
    description: "For professionals and small teams",
    features: [
      "Unlimited datasets",
      "5,000 queries/month",
      "Advanced visualizations",
      "Unlimited history",
      "Priority support",
    ],
    cta: "Start Free Trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For organizations at scale",
    features: [
      "Everything in Pro",
      "Custom integrations",
      "SSO & SAML",
      "Dedicated support",
      "SLA guarantee",
    ],
    cta: "Contact Sales",
    highlighted: false,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Database className="size-6 text-foreground" />
            <span className="text-lg font-semibold text-foreground">
              DataLens
            </span>
          </div>
          {/* <nav className="hidden items-center gap-8 md:flex">
            <Link href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Features
            </Link>
            <Link href="#pricing" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Pricing
            </Link>
            <Link href="#" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Documentation
            </Link>
          </nav> */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              AI-powered data analysis through conversation
            </h1>
            <p className="mt-6 text-pretty text-lg leading-8 text-muted-foreground">
              Upload your datasets and ask questions in natural language. Get
              instant insights, visualizations, and answers without writing a
              single line of code.
            </p>
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="gap-2">
                  Start analyzing free
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
              <Link href="#features">
                <Button variant="outline" size="lg">
                  See how it works
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="border-y border-border bg-muted/30">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px sm:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-background px-4 py-8 text-center sm:px-6"
              >
                <p className="text-3xl font-bold tracking-tight text-foreground">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Everything you need to analyze data
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              From upload to insight in minutes, not hours. Our platform handles
              the complexity so you can focus on decisions.
            </p>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-lg border border-border bg-card p-6"
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="size-5 text-primary" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-card-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      {/* <section
        id="pricing"
        className="border-t border-border bg-muted/30 py-24 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Start for free, upgrade when you need more power.
            </p>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl gap-8 lg:grid-cols-3">
            {pricingTiers.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-lg border bg-card p-8 ${
                  tier.highlighted
                    ? "border-primary ring-1 ring-primary"
                    : "border-border"
                }`}
              >
                <h3 className="text-lg font-semibold text-card-foreground">
                  {tier.name}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tier.description}
                </p>
                <p className="mt-6">
                  <span className="text-4xl font-bold tracking-tight text-card-foreground">
                    {tier.price}
                  </span>
                  {tier.price !== "Custom" && (
                    <span className="text-sm text-muted-foreground">
                      /month
                    </span>
                  )}
                </p>
                <ul className="mt-8 space-y-3">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-3 text-sm text-muted-foreground"
                    >
                      <Check className="size-4 text-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className="mt-8 block">
                  <Button
                    className="w-full"
                    variant={tier.highlighted ? "default" : "outline"}
                  >
                    {tier.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section> */}

      {/* CTA Section */}
      <section className="border-t border-border py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ready to transform your data workflow?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Join thousands of analysts who have already made the switch.
            </p>
            <div className="mt-10">
              <Link href="/register">
                <Button size="lg" className="gap-2">
                  Get started for free
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <Database className="size-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">DataLens</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built with AI. Designed for humans.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
