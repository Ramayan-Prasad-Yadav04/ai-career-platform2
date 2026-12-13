import type { PrismaClient } from "@prisma/client";
import { prisma } from "../db/prisma.js";
import {
  githubService,
  type GitHubService,
  type VerifiedCodingStack,
} from "./github.service.js";
import { llmService, type LlmService } from "./llm.service.js";
import { findTargetRoadmapForUser } from "./roadmap-lookup.js";

export class AnalysisService {
  constructor(
    private readonly db: PrismaClient = prisma,
    private readonly llm: LlmService = llmService,
    private readonly github: GitHubService = githubService
  ) {}

  async getSkillGapAnalysis(userId: string, roadmapId?: string) {
    const [profile, roadmap] = await Promise.all([
      this.db.userProfile.findUnique({ where: { userId } }),
      findTargetRoadmapForUser(this.db, userId, roadmapId),
    ]);

    const completedNodes = roadmap.nodes.filter((n) => n.status === "completed");
    const inProgressNodes = roadmap.nodes.filter(
      (n) => n.status === "in_progress"
    );
    const pendingNodes = roadmap.nodes.filter((n) => n.status === "pending");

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
        // Non-fatal: proceed with stored profile + roadmap nodes if GitHub rate-limits
        githubStack = null;
      }
    }

    const analysis = await this.llm.analyzeSkillGap({
      targetRole: roadmap.targetRole,
      profile: profile?.manualProfile ?? null,
      githubUsername: profile?.githubUsername ?? null,
      githubStack,
      completedNodes: completedNodes.map((n) => ({
        title: n.title,
        category: n.category,
        estimatedHours: n.estimatedHours,
      })),
      inProgressNodes: inProgressNodes.map((n) => ({
        title: n.title,
        category: n.category,
        estimatedHours: n.estimatedHours,
      })),
      pendingNodes: pendingNodes.map((n) => ({
        title: n.title,
        category: n.category,
        estimatedHours: n.estimatedHours,
      })),
    });

    return {
      roadmap_id: roadmap.id,
      roadmap_status: roadmap.status,
      metrics: {
        total_nodes: roadmap.nodes.length,
        completed_nodes: completedNodes.length,
        in_progress_nodes: inProgressNodes.length,
        pending_nodes: pendingNodes.length,
        total_hours: totalHours,
        completed_hours: completedHours,
        remaining_hours: totalHours - completedHours,
        completion_percentage: completionPct,
      },
      analysis,
    };
  }
}

export const analysisService = new AnalysisService();
