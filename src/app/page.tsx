import * as React from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Calendar, Users, MessageSquare, Search, BarChart3, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function LandingPage() {
  // If user is already authenticated, redirect them directly to the dashboard overview
  const session = await auth();
  if (session?.user) {
    redirect("/dashboard");
  }

  const features = [
    {
      title: "Content Calendar",
      desc: "Visualize and plan your social queue in a monthly interactive layout grid.",
      icon: <Calendar className="h-5 w-5 text-accent" />,
    },
    {
      title: "Team Approvals Workflow",
      desc: "Incorporate client review workflows. Approve, reject, or request edits with logs.",
      icon: <Users className="h-5 w-5 text-accent" />,
    },
    {
      title: "Social Inbox Client",
      desc: "Collect customer comments and direct messages. Send replies directly from the app.",
      icon: <MessageSquare className="h-5 w-5 text-accent" />,
    },
    {
      title: "Brand Listening",
      desc: "Track keyword sentiment analytics scanning positive, neutral, or negative mentions.",
      icon: <Search className="h-5 w-5 text-accent" />,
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

      {/* Hero Body */}
      <main className="flex-1 flex flex-col items-center justify-center py-16 px-6 sm:px-12 md:px-24 text-center max-w-4xl mx-auto space-y-8">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 text-accent border border-accent/20 px-3.5 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 fill-accent/10 animate-pulse" />
            <span>BrandFlow SaaS MVP Launching</span>
          </span>
          
          <h1 className="text-3xl sm:text-5xl font-extrabold text-primary tracking-tight leading-tight">
            Social Media Management,<br />
            <span className="text-accent">Collaborative & Streamlined.</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-500 max-w-lg mx-auto leading-relaxed">
            Consolidate your brand workspaces, schedule posts via content calendars, coordinate team approvals, monitor keywords, and respond to direct messages in one dashboard.
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild variant="accent" size="lg" className="font-semibold cursor-pointer shadow-md shadow-accent/25">
            <Link href="/signup" className="flex items-center gap-2">
              <span>Create Free Account</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="font-semibold cursor-pointer bg-white">
            <Link href="/login">Access Demo Sign In</Link>
          </Button>
        </div>

        {/* Features Preview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full pt-12 text-left">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-2.5 transition-all hover:shadow-md hover:border-accent/20"
            >
              <div className="flex items-center gap-2.5">
                <span className="bg-teal-50 border border-teal-100 rounded-lg p-2 shrink-0">
                  {feature.icon}
                </span>
                <h3 className="font-bold text-slate-800 text-sm sm:text-base">
                  {feature.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 leading-normal font-medium">
                {feature.desc}
              </p>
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
