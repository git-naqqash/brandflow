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

    const { keyword } = await request.json();

    if (!keyword || !keyword.trim()) {
      return NextResponse.json({ error: "Keyword cannot be empty" }, { status: 400 });
    }

    const trimmed = keyword.trim();

    const dateOffset = (hours: number) => {
      const d = new Date();
      d.setHours(d.getHours() - hours);
      return d;
    };

    // Insert mock keyword mentions with positive, neutral, and negative sentiment
    await prisma.keywordMention.createMany({
      data: [
        {
          workspaceId: activeWorkspaceId,
          keyword: trimmed,
          source: "Twitter",
          title: `Mention of ${trimmed}`,
          snippet: `Just set up ${trimmed} for our social campaigns. The dashboard is incredibly intuitive and speeds up our review logs. Recommended!`,
          sentiment: "POSITIVE",
          url: "https://twitter.com/dev_reviewer/status/99",
          publishedAt: dateOffset(2),
        },
        {
          workspaceId: activeWorkspaceId,
          keyword: trimmed,
          source: "Web",
          title: `Tech blog review on ${trimmed}`,
          snippet: `We took a look at ${trimmed} for social listening. It captures keyword feeds cleanly, though we hope they add deeper analytics charts soon.`,
          sentiment: "NEUTRAL",
          url: "https://techblog.com/brandflow-review",
          publishedAt: dateOffset(6),
        },
        {
          workspaceId: activeWorkspaceId,
          keyword: trimmed,
          source: "Reddit",
          title: `r/marketing thread on ${trimmed}`,
          snippet: `Had a couple of delays during media uploads on ${trimmed}. The base64 file wrapper worked as a backup, but hopefully they optimize this soon.`,
          sentiment: "NEGATIVE",
          url: "https://reddit.com/r/marketing/comments/99",
          publishedAt: dateOffset(18),
        },
      ],
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to add monitoring keyword:", error);
    return NextResponse.json({ error: error.message || "Failed to monitor keyword" }, { status: 500 });
  }
}
