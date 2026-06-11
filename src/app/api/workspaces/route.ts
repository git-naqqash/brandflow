import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name } = await request.json();
    if (!name) {
      return NextResponse.json({ error: "Missing workspace name" }, { status: 400 });
    }

    // Create a new workspace and make the user its admin
    const workspace = await prisma.$transaction(async (tx) => {
      const ws = await tx.workspace.create({
        data: { name },
      });

      await tx.workspaceMember.create({
        data: {
          workspaceId: ws.id,
          userId: session.user.id,
          role: "ADMIN",
        },
      });

      return ws;
    });

    return NextResponse.json(workspace);
  } catch (error: any) {
    console.error("Failed to create workspace:", error);
    return NextResponse.json({ error: error.message || "Failed to create workspace" }, { status: 500 });
  }
}
