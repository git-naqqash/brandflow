import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getActiveWorkspaceId } from "@/lib/workspace";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

    if (!activeWorkspaceId) {
      return NextResponse.json([]);
    }

    const posts = await prisma.post.findMany({
      where: {
        workspaceId: activeWorkspaceId,
      },
      include: {
        profiles: true,
        creator: { select: { name: true, email: true, image: true } },
        approvalLogs: { 
          include: { user: { select: { name: true } } }, 
          orderBy: { createdAt: "desc" } 
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(posts);
  } catch (error: any) {
    console.error("Posts list fetch error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch posts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const activeWorkspaceId = await getActiveWorkspaceId(session.user.id);

    if (!activeWorkspaceId) {
      return NextResponse.json({ error: "No active workspace context" }, { status: 400 });
    }

    const { content, mediaUrls, status, scheduledAt, profileIds } = await request.json();

    if (!content && (!mediaUrls || mediaUrls.length === 0)) {
      return NextResponse.json({ error: "Post content or media must be provided" }, { status: 400 });
    }

    const profilesConnect = profileIds?.map((id: string) => ({ id })) || [];

    const post = await prisma.post.create({
      data: {
        workspaceId: activeWorkspaceId,
        creatorId: session.user.id,
        content: content || "",
        mediaUrls: mediaUrls || [],
        status: status || "DRAFT",
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        profiles: {
          connect: profilesConnect,
        },
      },
      include: {
        profiles: true,
      },
    });

    return NextResponse.json(post);
  } catch (error: any) {
    console.error("Post create error:", error);
    return NextResponse.json({ error: error.message || "Failed to create post" }, { status: 500 });
  }
}
