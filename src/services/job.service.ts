import type { PrismaClient } from "@prisma/client";
import { prisma } from "../db/prisma.js";
import type { JobsQueryInput } from "../types/api.js";
import {
  githubService,
  type GitHubService,
  type VerifiedCodingStack,
} from "./github.service.js";
import { llmService, type LlmService } from "./llm.service.js";
import { findTargetRoadmapForUser } from "./roadmap-lookup.js";

export class JobService {
  constructor(
    private readonly db: PrismaClient = prisma,
    private readonly llm: LlmService = llmService,
    private readonly github: GitHubService = githubService
  ) {}

  async matchJobsForUser(userId: string, query: JobsQueryInput) {
    const [profile, roadmap] = await Promise.all([
      this.db.userProfile.findUnique({ where: { userId } }),
      findTargetRoadmapForUser(this.db, userId, query.roadmapId),
    ]);

    const completedNodes = roadmap.nodes.filter((n) => n.status === "completed");
    const pendingNodes = roadmap.nodes.filter((n) => n.status !== "completed");

    const totalHours = roadmap.nodes.reduce(
      (acc, n) => acc + n.estimatedHours,
      0
    );
    const completedHours = completedNodes.reduce(
      (acc, n) => acc + n.estimatedHours,
      0
    );
    const completionPct =
      totalHours > 0 ? Math.round((completedHours / totalHours) * 100) : 0;

    let githubStack: VerifiedCodingStack | null = null;
    if (profile?.githubUsername) {
      try {
        githubStack = await this.github.verifyCodingStack(
          profile.githubUsername
        );
      } catch {
        githubStack = null;
      }
    }

    const matches = await this.llm.matchJobs({
      targetRole: roadmap.targetRole,
      profile: profile?.manualProfile ?? null,
      githubUsername: profile?.githubUsername ?? null,
      githubStack,
      completionPct,
      completedNodeTitles: completedNodes.map((n) => n.title),
      pendingNodeTitles: pendingNodes.map((n) => n.title),
      location: query.location,
      experienceLevel: query.experience_level,
    });

    return {
      roadmap_id: roadmap.id,
      target_role: roadmap.targetRole,
      roadmap_completion_percentage: completionPct,
      filters: {
        location: query.location ?? null,
        experience_level: query.experience_level ?? null,
      },
      ...matches,
    };
  }
}

export const jobService = new JobService();
