import * as React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { MonitoringClient } from "./monitoring-client";

export default async function MonitoringPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

  if (!activeWorkspaceId) {
    redirect("/dashboard/profiles");
  }

  // Fetch mentions for this active workspace
  const mentions = await prisma.keywordMention.findMany({
    where: { workspaceId: activeWorkspaceId },
    orderBy: { publishedAt: "desc" },
  });

  // Serialize date fields for client component hydration
  const serializedMentions = mentions.map((mention) => ({
    ...mention,
    publishedAt: mention.publishedAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          Brand Listening & Keyword Monitoring
        </h2>
        <p className="text-sm text-slate-500">
          Track web and social mentions of your brand, products, or competitors and analyze user sentiment trends.
        </p>
      </div>

      <MonitoringClient initialMentions={serializedMentions} />
    </div>
  );
}
