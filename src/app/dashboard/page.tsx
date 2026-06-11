import * as React from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  Share2,
  ThumbsUp,
  Inbox,
  TrendingUp,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

  if (!activeWorkspaceId) {
    redirect("/login");
  }

  // 1. Fetch counts
  const profilesCount = await prisma.socialProfile.count({
    where: { workspaceId: activeWorkspaceId },
  });

  const scheduledCount = await prisma.post.count({
    where: { workspaceId: activeWorkspaceId, status: "SCHEDULED" },
  });

  const pendingCount = await prisma.post.count({
    where: { workspaceId: activeWorkspaceId, status: "PENDING_APPROVAL" },
  });

  // 2. Fetch pending posts for quick actions
  const pendingPosts = await prisma.post.findMany({
    where: { workspaceId: activeWorkspaceId, status: "PENDING_APPROVAL" },
    include: { profiles: true, creator: true },
    orderBy: { createdAt: "desc" },
    take: 3,
  });

  // 3. Fetch recent calendar queue activity
  const recentPosts = await prisma.post.findMany({
    where: { workspaceId: activeWorkspaceId },
    include: { profiles: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "SCHEDULED":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "PENDING_APPROVAL":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "FAILED":
        return "bg-red-50 text-red-700 border-red-100";
      default:
        return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Hero card */}
      <div className="rounded-2xl bg-gradient-to-r from-primary via-slate-900 to-slate-800 p-6 md:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/25 text-white border border-accent/35 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 fill-white/10" />
            <span>BrandFlow Workspace Active</span>
          </span>
          <h2 className="text-2xl font-bold md:text-3xl leading-tight tracking-tight">
            Welcome back, {session.user.name || "BrandFlow User"}!
          </h2>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed font-medium">
            Manage your brand queues, link channels, and collaborate on schedule calendars from one dashboard.
          </p>
        </div>
        {/* Background glow graphics */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-accent/20 to-transparent pointer-events-none" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <span className="rounded-xl bg-teal-50 text-accent p-3">
              <Share2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Connected Accounts</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{profilesCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <span className="rounded-xl bg-teal-50 text-accent p-3">
              <Calendar className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Scheduled Posts</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{scheduledCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl">
          <CardContent className="p-5 flex items-center gap-4">
            <span className="rounded-xl bg-teal-50 text-accent p-3">
              <ThumbsUp className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Awaiting Review</p>
              <p className="text-xl font-bold text-slate-900 mt-0.5">{pendingCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Approvals section */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Clock className="h-4.5 w-4.5 text-accent" />
              <span>Pending Review Queue ({pendingCount})</span>
            </h3>
            {pendingCount > 0 && (
              <Button asChild variant="link" size="sm" className="text-accent font-semibold p-0 cursor-pointer">
                <Link href="/dashboard/posts" className="flex items-center gap-1">
                  <span>View All Approvals</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            )}
          </div>

          {pendingPosts.length === 0 ? (
            <Card className="border border-slate-200 bg-white shadow-xs rounded-xl p-6 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
              <p className="text-xs font-bold text-slate-800 mt-2">All Caught Up!</p>
              <p className="text-[11px] text-slate-400 mt-0.5">There are no posts awaiting team review right now.</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingPosts.map((post) => (
                <Card key={post.id} className="border border-slate-200 bg-white shadow-xs rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex justify-between items-center gap-4">
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs text-slate-700 font-medium truncate max-w-md">
                        &quot;{post.content || "[Media only]"}&quot;
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold">
                        <span className="flex items-center gap-1">
                          <Avatar src={post.creator.image} fallback={post.creator.name || "U"} className="h-4 w-4" />
                          <span>{post.creator.name}</span>
                        </span>
                        <span>•</span>
                        <span>Scheduled: {post.scheduledAt ? new Date(post.scheduledAt).toLocaleDateString() : "Draft"}</span>
                      </div>
                    </div>

                    <Button asChild variant="outline" size="sm" className="font-semibold text-xs shrink-0 cursor-pointer">
                      <Link href="/dashboard/posts">Review</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Quick Actions Shortcuts */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Quick Operations</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link href="/dashboard/calendar" className="flex items-center justify-between border border-slate-200 bg-white p-4 rounded-xl shadow-2xs hover:bg-slate-50 transition-colors group">
                <span className="flex items-center gap-3">
                  <span className="rounded-lg bg-teal-50 text-accent p-2">
                    <Calendar className="h-4.5 w-4.5" />
                  </span>
                  <span className="text-xs font-bold text-slate-800">Schedule on Calendar</span>
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link href="/dashboard/inbox" className="flex items-center justify-between border border-slate-200 bg-white p-4 rounded-xl shadow-2xs hover:bg-slate-50 transition-colors group">
                <span className="flex items-center gap-3">
                  <span className="rounded-lg bg-teal-50 text-accent p-2">
                    <Inbox className="h-4.5 w-4.5" />
                  </span>
                  <span className="text-xs font-bold text-slate-800">Check Social Inbox</span>
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activity Sidebar */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <TrendingUp className="h-4.5 w-4.5 text-accent" />
            <span>Recent Queue</span>
          </h3>

          <Card className="border border-slate-200 bg-white shadow-xs rounded-xl overflow-hidden">
            <CardContent className="p-4 space-y-4">
              {recentPosts.length === 0 ? (
                <div className="text-center py-6">
                  <AlertCircle className="h-8 w-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700 mt-2">Queue is Empty</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Use the calendar to populate your brand flow.</p>
                </div>
              ) : (
                <div className="flow-root">
                  <ul className="-mb-8 divide-y divide-slate-100">
                    {recentPosts.map((post, postIdx) => (
                      <li key={post.id} className="py-3.5">
                        <div className="relative flex space-x-3">
                          <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                            <div>
                              <p className="text-xs font-medium text-slate-800 truncate max-w-[150px]">
                                {post.content || "[Photo post]"}
                              </p>
                              <p className="text-[9px] text-slate-400 font-semibold mt-0.5">
                                Channels: {post.profiles.map((p) => p.handle).join(", ") || "None"}
                              </p>
                            </div>
                            <div className="text-right text-[10px] whitespace-nowrap">
                              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 font-bold uppercase ${getStatusBadge(post.status)}`}>
                                {post.status.replace("_", " ")}
                              </span>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
