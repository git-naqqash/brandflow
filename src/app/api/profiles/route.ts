import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";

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

    const { platform, name, handle, avatarUrl } = await request.json();

    if (!platform || !name || !handle) {
      return NextResponse.json({ error: "Missing required profile details" }, { status: 400 });
    }

    // Link a new mock profile
    const profile = await prisma.socialProfile.create({
      data: {
        workspaceId: activeWorkspaceId,
        platform,
        name,
        handle,
        avatarUrl: avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        status: "CONNECTED",
      },
    });

    return NextResponse.json(profile);
  } catch (error: any) {
    console.error("Failed to link social profile:", error);
    return NextResponse.json({ error: error.message || "Failed to link profile" }, { status: 500 });
  }
}
