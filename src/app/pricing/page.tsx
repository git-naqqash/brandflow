import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Check, Sparkles } from "lucide-react";

export default function PricingPage() {
  const tiers = [
    {
      name: "Starter",
      price: "$0",
      description: "Perfect for testing out social queues.",
      features: [
        "1 Workspace",
        "Up to 3 Social Profiles",
        "10 Scheduled Posts / month",
        "Basic Analytics",
      ],
      cta: "Start Free",
      href: "/signup",
      popular: false,
    },
    {
      name: "Professional",
      price: "$29",
      description: "For small teams and growing brands.",
      features: [
        "3 Workspaces",
        "Up to 10 Social Profiles",
        "Unlimited Scheduled Posts",
        "Advanced Analytics & Sentiment Tracker",
        "Collaborative Approval Workflows",
      ],
      cta: "Try Professional",
      href: "/signup",
      popular: true,
    },
    {
      name: "Enterprise",
      price: "$99",
      description: "For agencies and large scale operations.",
      features: [
        "Unlimited Workspaces",
        "Unlimited Social Profiles",
        "Unlimited Scheduled Posts",
        "Dedicated Accounts Manager",
        "Priority Support & API Access",
      ],
      cta: "Contact Sales",
      href: "/signup",
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Navbar header */}
      <header className="flex h-16 shrink-0 items-center justify-between bg-white border-b border-slate-200 px-6 sm:px-12 md:px-24">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded bg-accent text-white font-bold text-lg shadow-sm shadow-accent/20">
            B
          </span>
          <span className="text-xl font-bold tracking-tight text-primary">
            Brand<span className="text-accent">Flow</span>
          </span>
        </div>

        <div className="flex gap-2.5">
          <Button asChild variant="ghost" size="sm" className="font-semibold text-xs cursor-pointer">
            <Link href="/login">Sign In</Link>
          </Button>
          <Button asChild variant="accent" size="sm" className="font-semibold text-xs cursor-pointer shadow-sm">
            <Link href="/signup">Get Started</Link>
          </Button>
        </div>
      </header>

      {/* Pricing Tiers Grid */}
      <main className="flex-1 max-w-5xl mx-auto py-16 px-6 space-y-12">
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">
            Simple, Transparent Pricing
          </h1>
          <p className="text-slate-500 max-w-md mx-auto text-sm sm:text-base">
            Choose the package that aligns with your brand operations. Every account starts with a 14-day professional trial.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {tiers.map((tier, idx) => (
            <div
              key={idx}
              className={`bg-white border rounded-2xl p-6 flex flex-col justify-between shadow-2xs relative ${
                tier.popular ? "border-accent ring-2 ring-accent/20" : "border-slate-200"
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-accent text-white px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  <Sparkles className="h-2.5 w-2.5 fill-white" />
                  Most Popular
                </span>
              )}
              <div className="space-y-5">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-800">{tier.name}</h3>
                  <p className="text-xs text-slate-400 font-medium">{tier.description}</p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">{tier.price}</span>
                  <span className="text-xs text-slate-400 font-semibold">/ month</span>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-500 font-medium border-t border-slate-100 pt-4">
                  {tier.features.map((feature, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-accent shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4">
                <Button
                  asChild
                  variant={tier.popular ? "accent" : "outline"}
                  className="w-full font-semibold text-xs py-2 shadow-sm"
                >
                  <Link href={tier.href}>{tier.cta}</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="h-14 bg-white border-t border-slate-200/80 flex items-center justify-between px-6 sm:px-12 md:px-24 text-xs font-semibold text-slate-400">
        <p>© 2026 BrandFlow Inc. All rights reserved.</p>
        <div className="flex gap-4">
          <Link href="/login" className="hover:text-slate-600 transition-colors">Privacy</Link>
          <Link href="/login" className="hover:text-slate-600 transition-colors">Terms</Link>
        </div>
      </footer>
    </div>
  );
}
