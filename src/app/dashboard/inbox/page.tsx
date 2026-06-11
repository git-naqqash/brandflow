import * as React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { InboxClient } from "./inbox-client";

export default async function InboxPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

  if (!activeWorkspaceId) {
    redirect("/dashboard/profiles");
  }

  // Fetch conversations belonging to active workspace
  const threads = await prisma.inboxThread.findMany({
    where: { workspaceId: activeWorkspaceId },
    include: { 
      messages: { orderBy: { createdAt: "asc" } } 
    },
    orderBy: { updatedAt: "desc" },
  });

  // Serialize datetime instances to prevent hydration mismatches
  const serializedThreads = threads.map((thread) => ({
    ...thread,
    updatedAt: thread.updatedAt.toISOString(),
    messages: thread.messages.map((msg) => ({
      ...msg,
      createdAt: msg.createdAt.toISOString(),
    })),
  }));

  return (
    <div className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
      <div className="shrink-0">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          Social Inbox
        </h2>
        <p className="text-sm text-slate-500">
          Reply to customer comments and direct messages received on connected channels in one place.
        </p>
      </div>

      <div className="flex-1 min-h-0 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <InboxClient initialThreads={serializedThreads} />
      </div>
    </div>
  );
}
