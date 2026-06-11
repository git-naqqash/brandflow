import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        profiles: true,
        approvalLogs: { 
          include: { user: { select: { name: true } } }, 
          orderBy: { createdAt: "desc" } 
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error: any) {
    console.error("Failed to fetch post:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch post" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const { content, mediaUrls, status, scheduledAt, profileIds } = await request.json();

    // Verify existing post ownership and obtain current profiles for replacement
    const existingPost = await prisma.post.findUnique({
      where: { id },
      include: { profiles: true },
    });

    if (!existingPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const profilesDisconnect = existingPost.profiles.map((p) => ({ id: p.id }));
    const profilesConnect = profileIds?.map((pid: string) => ({ id: pid })) || [];

    const updatedPost = await prisma.post.update({
      where: { id },
      data: {
        content: content !== undefined ? content : existingPost.content,
        mediaUrls: mediaUrls !== undefined ? mediaUrls : existingPost.mediaUrls,
        status: status !== undefined ? status : existingPost.status,
        scheduledAt: scheduledAt !== undefined ? (scheduledAt ? new Date(scheduledAt) : null) : existingPost.scheduledAt,
        profiles: {
          disconnect: profilesDisconnect,
          connect: profilesConnect,
        },
      },
      include: {
        profiles: true,
      },
    });

    return NextResponse.json(updatedPost);
  } catch (error: any) {
    console.error("Failed to update post:", error);
    return NextResponse.json({ error: error.message || "Failed to update post" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await prisma.post.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to delete post:", error);
    return NextResponse.json({ error: error.message || "Failed to delete post" }, { status: 500 });
  }
}
