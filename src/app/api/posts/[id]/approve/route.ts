import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    const comment = body.comment || "";

    const post = await prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const updatedPost = await prisma.$transaction(async (tx) => {
      // Create approval log
      await tx.approvalLog.create({
        data: {
          postId: id,
          userId: session.user.id,
          action: "APPROVE",
          comment: comment || "Approved for publishing queue",
        },
      });

      // Update post status to SCHEDULED
      return await tx.post.update({
        where: { id },
        data: {
          status: "SCHEDULED",
        },
      });
    });

    return NextResponse.json(updatedPost);
  } catch (error: any) {
    console.error("Failed to approve post:", error);
    return NextResponse.json({ error: error.message || "Failed to approve post" }, { status: 500 });
  }
}
