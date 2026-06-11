import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { Role } from "@prisma/client";

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

    if (!activeWorkspaceId) {
      return NextResponse.json({ error: "No active workspace selected" }, { status: 400 });
    }

    const { name } = await request.json();

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Workspace name cannot be empty" }, { status: 400 });
    }

    // Verify user is an ADMIN of the workspace
    const adminCheck = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: activeWorkspaceId,
        userId: session.user.id,
        role: Role.ADMIN,
      },
    });

    if (!adminCheck) {
      return NextResponse.json({ error: "Only admins can edit workspace details" }, { status: 403 });
    }

    const updatedWorkspace = await prisma.workspace.update({
      where: { id: activeWorkspaceId },
      data: { name: name.trim() },
    });

    return NextResponse.json(updatedWorkspace);
  } catch (error: any) {
    console.error("Failed to update workspace:", error);
    return NextResponse.json({ error: error.message || "Failed to update workspace" }, { status: 500 });
  }
}
