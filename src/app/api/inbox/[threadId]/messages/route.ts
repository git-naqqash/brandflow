import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ threadId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { threadId } = await params;
    const { content } = await request.json();

    if (!content || !content.trim()) {
      return NextResponse.json({ error: "Message content cannot be empty" }, { status: 400 });
    }

    // Appending reply inside a Prisma transaction
    const message = await prisma.$transaction(async (tx) => {
      const msg = await tx.inboxMessage.create({
        data: {
          threadId,
          sender: "USER",
          content: content.trim(),
        },
      });

      await tx.inboxThread.update({
        where: { id: threadId },
        data: {
          lastMessage: content.trim(),
        },
      });

      return msg;
    });

    return NextResponse.json(message);
  } catch (error: any) {
    console.error("Failed to append inbox message:", error);
    return NextResponse.json({ error: error.message || "Failed to send message" }, { status: 500 });
  }
}
