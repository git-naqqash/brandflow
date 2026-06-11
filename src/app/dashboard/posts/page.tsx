import * as React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { PostsClient } from "./posts-client";

export default async function PostsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

  if (!activeWorkspaceId) {
    redirect("/dashboard/profiles");
  }

  // Fetch all posts for the workspace, including profiles, creators, and approval logs
  const posts = await prisma.post.findMany({
    where: { workspaceId: activeWorkspaceId },
    include: {
      profiles: true,
      creator: { select: { name: true, email: true, image: true } },
      approvalLogs: {
        include: { user: { select: { name: true, image: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Serialize date fields for client component hydration
  const serializedPosts = posts.map((post) => ({
    ...post,
    scheduledAt: post.scheduledAt ? post.scheduledAt.toISOString() : null,
    publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
    approvalLogs: post.approvalLogs.map((log) => ({
      ...log,
      createdAt: log.createdAt.toISOString(),
    })),
  }));

  // Fetch member role for active workspace
  const member = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId: activeWorkspaceId,
      userId: session.user.id,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          Posts Queue & Review
        </h2>
        <p className="text-sm text-slate-500">
          Monitor your brand&apos;s publishing pipelines. Submit drafts for review, approve teammate posts, or check failed queues.
        </p>
      </div>

      <PostsClient
        initialPosts={serializedPosts}
        currentUserRole={member?.role || "MEMBER"}
      />
    </div>
  );
}
