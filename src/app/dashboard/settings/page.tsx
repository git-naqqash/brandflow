import * as React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { SettingsClient } from "./settings-client";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

  if (!activeWorkspaceId) {
    redirect("/dashboard/profiles");
  }

  // Fetch workspace details and memberships
  const workspace = await prisma.workspace.findUnique({
    where: { id: activeWorkspaceId },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, image: true } },
        },
      },
    },
  });

  if (!workspace) {
    redirect("/dashboard");
  }

  // Find current user membership
  const currentMember = workspace.members.find((m) => m.userId === session.user.id);

  // Map workspace members to client-friendly objects
  const serializedWorkspace = {
    id: workspace.id,
    name: workspace.name,
    members: workspace.members.map((member) => ({
      id: member.id,
      role: member.role,
      user: {
        id: member.user.id,
        name: member.user.name,
        email: member.user.email,
        image: member.user.image,
      },
    })),
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          Workspace Settings & Team
        </h2>
        <p className="text-sm text-slate-500">
          Modify workspace details, manage user access levels, and invite client reviewers.
        </p>
      </div>

      <SettingsClient
        initialWorkspace={serializedWorkspace}
        currentUserRole={currentMember?.role || "MEMBER"}
      />
    </div>
  );
}
