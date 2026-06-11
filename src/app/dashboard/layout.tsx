import * as React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { ComposerProvider } from "@/components/posts/composer-context";
import { PostComposer } from "@/components/posts/post-composer";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  // 1. Fetch user workspaces
  const memberships = await prisma.workspaceMember.findMany({
    where: { userId: session.user.id },
    include: { workspace: true },
  });

  const workspaces = memberships.map((m) => m.workspace);

  if (workspaces.length === 0) {
    // Fallback: create a default workspace if somehow none exists
    const defaultWs = await prisma.$transaction(async (tx) => {
      const ws = await tx.workspace.create({
        data: { name: `${session.user.name || "User"}'s Workspace` },
      });
      await tx.workspaceMember.create({
        data: { workspaceId: ws.id, userId: session.user.id, role: "ADMIN" },
      });
      return ws;
    });
    workspaces.push(defaultWs);
  }

  // 2. Resolve active workspace ID safely
  const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);
  if (!activeWorkspaceId) {
    redirect("/login");
  }

  // 3. Fetch connected social profiles
  const profiles = await prisma.socialProfile.findMany({
    where: { workspaceId: activeWorkspaceId },
  });

  // Convert schema profiles to client composer profiles
  const formattedProfiles = profiles.map((p) => ({
    id: p.id,
    platform: p.platform,
    name: p.name,
    handle: p.handle,
    avatarUrl: p.avatarUrl,
  }));

  // Find active workspace details
  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId)!;

  return (
    <ComposerProvider profiles={formattedProfiles}>
      <div className="flex h-screen w-screen overflow-hidden bg-slate-50">
        {/* Sidebar Navigation */}
        <Sidebar
          workspaces={workspaces}
          activeWorkspaceId={activeWorkspaceId}
          user={session.user}
        />

        {/* Core Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Header Bar */}
          <HeaderWrapper
            connectedProfiles={formattedProfiles}
          />
          
          {/* Page Contents */}
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>

      {/* Global Post Scheduler Dialog */}
      <PostComposer />
    </ComposerProvider>
  );
}

// Separate client component trigger for Header inside Server layout
// We wrap it in a client component to easily call useComposer hook!
import { HeaderTrigger } from "./header-wrapper-client";

function HeaderWrapper({ connectedProfiles }: { connectedProfiles: any[] }) {
  return <HeaderTrigger connectedProfiles={connectedProfiles} />;
}
