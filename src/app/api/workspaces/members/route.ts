import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";
import { Role } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

    if (!activeWorkspaceId) {
      return NextResponse.json({ error: "No active workspace selected" }, { status: 400 });
    }

    const { email, role } = await request.json();

    if (!email || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Verify requester has ADMIN role in workspace to add members
    const adminCheck = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: activeWorkspaceId,
        userId: session.user.id,
        role: Role.ADMIN,
      },
    });

    if (!adminCheck) {
      return NextResponse.json({ error: "Only admins can add workspace members" }, { status: 403 });
    }

    // Find or create user
    let targetUser = await prisma.user.findUnique({
      where: { email },
    });

    if (!targetUser) {
      targetUser = await prisma.user.create({
        data: {
          email,
          name: email.split("@")[0],
          password: "password123", // default fallback password
        },
      });
    }

    // Verify targetUser is not already a member
    const existingMember = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: activeWorkspaceId,
        userId: targetUser.id,
      },
    });

    if (existingMember) {
      return NextResponse.json({ error: "User is already a member of this workspace" }, { status: 400 });
    }

    // Associate member
    const newMember = await prisma.workspaceMember.create({
      data: {
        workspaceId: activeWorkspaceId,
        userId: targetUser.id,
        role: role as Role,
      },
      include: {
        user: { select: { name: true, email: true, image: true } },
      },
    });

    return NextResponse.json(newMember);
  } catch (error: any) {
    console.error("Failed to add workspace member:", error);
    return NextResponse.json({ error: error.message || "Failed to add member" }, { status: 500 });
  }
}
