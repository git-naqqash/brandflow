import * as React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { CalendarClient } from "./calendar-client";

export default async function CalendarPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

  if (!activeWorkspaceId) {
    redirect("/dashboard/profiles");
  }

  // Fetch all posts for this active workspace
  const posts = await prisma.post.findMany({
    where: { workspaceId: activeWorkspaceId },
    include: {
      profiles: true,
      creator: { select: { name: true, email: true, image: true } },
    },
    orderBy: { scheduledAt: "asc" },
  });

  // Re-map serializable Prisma objects to standard JSON for Client Components
  const serializedPosts = posts.map((post) => ({
    ...post,
    scheduledAt: post.scheduledAt ? post.scheduledAt.toISOString() : null,
    publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          Content Calendar
        </h2>
        <p className="text-sm text-slate-500">
          Visualize your social queue. Click a date to compose a post for that day, or select an existing card to reschedule.
        </p>
      </div>

      <CalendarClient initialPosts={serializedPosts} />
    </div>
  );
}
