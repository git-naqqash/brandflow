import * as React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ProfilesClient } from "./profiles-client";

export default async function ProfilesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

  if (!activeWorkspaceId) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center shadow-xs">
        <p className="text-sm font-semibold text-slate-500">No active workspace selected.</p>
      </div>
    );
  }

  // Fetch connected profiles
  const profiles = await prisma.socialProfile.findMany({
    where: { workspaceId: activeWorkspaceId },
    orderBy: { platform: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          Connected Channels
        </h2>
        <p className="text-sm text-slate-500">
          Link and manage your brand&apos;s social profiles. Posts scheduled on the calendar will publish to these channels.
        </p>
      </div>

      <ProfilesClient initialProfiles={profiles} />
    </div>
  );
}
