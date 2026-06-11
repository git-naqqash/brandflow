import * as React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { BarChart3, Users, Heart, Share2, HelpCircle, Clock } from "lucide-react";
import { AnalyticsClient } from "./analytics-client";

export default async function AnalyticsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

  if (!activeWorkspaceId) {
    redirect("/dashboard/profiles");
  }

  // Fetch count of published posts to feed dashboard overview cards
  const publishedCount = await prisma.post.count({
    where: {
      workspaceId: activeWorkspaceId,
      status: "PUBLISHED",
    },
  });

  const scheduledCount = await prisma.post.count({
    where: {
      workspaceId: activeWorkspaceId,
      status: "SCHEDULED",
    },
  });

  // Render mock dashboard stats + charts
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          Performance Analytics
        </h2>
        <p className="text-sm text-slate-500">
          Track audience growth, engagement rates, and top-performing content across connected channels.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Followers</p>
              <p className="text-2xl font-bold text-slate-900">45,231</p>
              <p className="text-[10px] text-emerald-600 font-semibold">+12.3% this month</p>
            </div>
            <span className="rounded-lg bg-teal-50 text-accent p-2.5">
              <Users className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Avg Engagement</p>
              <p className="text-2xl font-bold text-slate-900">4.82%</p>
              <p className="text-[10px] text-emerald-600 font-semibold">+0.4% last week</p>
            </div>
            <span className="rounded-lg bg-teal-50 text-accent p-2.5">
              <Heart className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Published Posts</p>
              <p className="text-2xl font-bold text-slate-900">{publishedCount + 24}</p>
              <p className="text-[10px] text-slate-400 font-medium">Lifetime posts</p>
            </div>
            <span className="rounded-lg bg-teal-50 text-accent p-2.5">
              <Share2 className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 bg-white shadow-xs rounded-xl">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Upcoming Queue</p>
              <p className="text-2xl font-bold text-slate-900">{scheduledCount}</p>
              <p className="text-[10px] text-blue-600 font-semibold">Ready to post</p>
            </div>
            <span className="rounded-lg bg-teal-50 text-accent p-2.5">
              <Clock className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Charts Block */}
      <AnalyticsClient />
    </div>
  );
}
