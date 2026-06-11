import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

/**
 * Resolves the active workspace ID for the logged-in user.
 * 1. Checks if the 'brandflow_workspace_id' cookie exists and belongs to the user.
 * 2. If cookie is missing or invalid, falls back to the user's oldest workspace membership.
 */
export async function getActiveWorkspaceId(userId: string): Promise<string | null> {
  const cookieStore = await cookies();
  const activeWorkspaceId = cookieStore.get("brandflow_workspace_id")?.value;

  if (activeWorkspaceId) {
    // Verify membership to prevent cross-workspace access
    const membership = await prisma.workspaceMember.findFirst({
      where: { userId, workspaceId: activeWorkspaceId },
    });
    if (membership) {
      return activeWorkspaceId;
    }
  }

  // Fallback: Query the first workspace membership in the database
  const firstMembership = await prisma.workspaceMember.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });

  return firstMembership?.workspaceId || null;
}
