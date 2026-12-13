import type { PrismaClient } from "@prisma/client";
import { NotFoundError } from "../types/errors.js";

export async function findTargetRoadmapForUser(
  db: PrismaClient,
  userId: string,
  roadmapId?: string
) {
  if (roadmapId) {
    const specific = await db.roadmap.findFirst({
      where: { id: roadmapId, userId },
      include: { nodes: { orderBy: { position: "asc" } } },
    });
    if (!specific) {
      throw new NotFoundError(
        `Roadmap '${roadmapId}' was not found for this user`
      );
    }
    return specific;
  }

  const active = await db.roadmap.findFirst({
    where: { userId, status: "active" },
    orderBy: { createdAt: "desc" },
    include: { nodes: { orderBy: { position: "asc" } } },
  });
  if (active) {
    return active;
  }

  const latest = await db.roadmap.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { nodes: { orderBy: { position: "asc" } } },
  });
  if (!latest) {
    throw new NotFoundError(
      "No roadmap found for user. Complete onboarding via POST /api/init first."
    );
  }
  return latest;
}
