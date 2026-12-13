import type { PrismaClient } from "@prisma/client";
import { prisma } from "../db/prisma.js";
import type { GeneratedRoadmapOutput, InitOnboardingInput } from "../types/api.js";
import { NotFoundError } from "../types/errors.js";
import type { ManualProfile } from "../types/profile.js";
import { llmService, type LlmService } from "./llm.service.js";

export class OnboardingService {
  constructor(
    private readonly db: PrismaClient = prisma,
    private readonly llm: LlmService = llmService
  ) {}

  async initializeOnboarding(userId: string, input: InitOnboardingInput) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundError(`User '${userId}' not found`);
    }

    // Dual-Flow LLM Orchestration
    let generated: GeneratedRoadmapOutput;
    let analysisSource: "github" | "manual_profile";

    if (input.use_github && input.github_username) {
      analysisSource = "github";
      generated = await this.llm.generateRoadmapFromGitHub(
        input.github_username,
        input.target_role,
        input.profile ?? user.profile?.manualProfile
      );
    } else {
      analysisSource = "manual_profile";
      generated = await this.llm.generateRoadmapFromProfile(
        input.profile!,
        input.target_role
      );
    }

    // Guarantee `manual_profile` satisfies Postgres CHECK constraint `chk_user_profiles_manual_profile_schema`
    const manualProfileToSave: ManualProfile =
      input.profile ??
      user.profile?.manualProfile ?? {
        interests:
          generated.verified_stack.length > 0
            ? generated.verified_stack.slice(0, 6)
            : [generated.primary_target_role],
        academics: {
          degree: "Not Provided",
          stream: "Not Provided",
          sem: 1,
          CGPA: 0,
        },
      };

    const resolvedTargetRole =
      input.target_role ?? generated.primary_target_role;

    const persisted = await this.db.$transaction(async (tx) => {
      const profile = await tx.userProfile.upsert({
        where: { userId },
        create: {
          userId,
          githubUsername: input.github_username ?? null,
          manualProfile: manualProfileToSave,
        },
        update: {
          ...(input.github_username !== undefined
            ? { githubUsername: input.github_username }
            : {}),
          manualProfile: manualProfileToSave,
        },
      });

      // Archive previous active roadmaps before creating the newly generated active roadmap
      await tx.roadmap.updateMany({
        where: { userId, status: "active" },
        data: { status: "archived" },
      });

      const roadmap = await tx.roadmap.create({
        data: {
          userId,
          targetRole: resolvedTargetRole,
          status: "active",
          nodes: {
            create: generated.nodes.map((node, index) => ({
              title: node.title,
              description: node.description,
              category: node.category,
              estimatedHours: node.estimated_hours,
              resources: node.resources,
              status: "pending",
              position: index,
            })),
          },
        },
        include: {
          nodes: {
            orderBy: { position: "asc" },
          },
        },
      });

      return { profile, roadmap };
    });

    return {
      analysis_source: analysisSource,
      target_roles: generated.target_roles,
      profile_summary: generated.profile_summary,
      verified_stack: generated.verified_stack,
      profile: persisted.profile,
      roadmap: persisted.roadmap,
    };
  }
}

export const onboardingService = new OnboardingService();
