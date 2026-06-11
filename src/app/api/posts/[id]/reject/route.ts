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
    const { comment } = await request.json();

    if (!comment) {
      return NextResponse.json({ error: "Rejection comment is required" }, { status: 400 });
    }

    const post = await prisma.post.findUnique({
      where: { id },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const updatedPost = await prisma.$transaction(async (tx) => {
      // Create rejection log
      await tx.approvalLog.create({
        data: {
          postId: id,
          userId: session.user.id,
          action: "REJECT",
          comment: comment,
        },
      });

      // Revert status to DRAFT
      return await tx.post.update({
        where: { id },
        data: {
          status: "DRAFT",
        },
      });
    });

    return NextResponse.json(updatedPost);
  } catch (error: any) {
    console.error("Failed to reject post:", error);
    return NextResponse.json({ error: error.message || "Failed to reject post" }, { status: 500 });
  }
}
