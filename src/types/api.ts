import { z } from "zod";
import { ManualProfileSchema } from "./profile.js";

const GITHUB_USERNAME_REGEX = /^[A-Za-z0-9]([A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

export const GitHubUsernameSchema = z
  .string()
  .trim()
  .min(1)
  .max(39)
  .regex(
    GITHUB_USERNAME_REGEX,
    "Invalid GitHub username format (1-39 alphanumeric chars or single hyphens)"
  );

/**
 * POST /api/init request payload
 */
export const InitOnboardingSchema = z
  .object({
    use_github: z.boolean(),
    github_username: GitHubUsernameSchema.optional(),
    profile: ManualProfileSchema.optional(),
    target_role: z.string().trim().min(2).max(150).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.use_github && !data.github_username) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["github_username"],
        message: "github_username is required when use_github is true",
      });
    }
    if (!data.use_github && !data.profile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["profile"],
        message: "profile is required when use_github is false",
      });
    }
  });

export type InitOnboardingInput = z.infer<typeof InitOnboardingSchema>;

/**
 * Shared query schema for GET /api/analysis and GET /api/jobs
 */
export const RoadmapQuerySchema = z.object({
  roadmapId: z.string().uuid().optional(),
});

export const JobsQuerySchema = RoadmapQuerySchema.extend({
  location: z.string().trim().min(1).max(100).optional(),
  experience_level: z
    .enum(["internship", "entry_level", "junior", "mid"])
    .optional(),
});

export type JobsQueryInput = z.infer<typeof JobsQuerySchema>;

/**
 * Structured LLM output schemas (runtime validated before DB writes or responses)
 */
export const RoadmapNodeGeneratedSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1),
  category: z.string().trim().min(1).max(80),
  estimated_hours: z.number().int().min(1).max(1000),
  resources: z.array(z.string().url()).min(1).max(8),
});

export const GeneratedRoadmapOutputSchema = z.object({
  target_roles: z.array(z.string().trim().min(1).max(150)).min(1).max(5),
  primary_target_role: z.string().trim().min(1).max(150),
  profile_summary: z.string().trim().min(1),
  verified_stack: z.array(z.string().trim().min(1)).default([]),
  nodes: z.array(RoadmapNodeGeneratedSchema).min(3).max(25),
});

export type GeneratedRoadmapOutput = z.infer<
  typeof GeneratedRoadmapOutputSchema
>;

export const SkillGapOutputSchema = z.object({
  target_role: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  current_skills: z.array(
    z.object({
      skill: z.string().trim().min(1),
      proficiency: z.enum(["beginner", "intermediate", "advanced"]),
      evidence: z.string().trim().min(1),
    })
  ),
  missing_skills: z.array(
    z.object({
      skill: z.string().trim().min(1),
      priority: z.enum(["critical", "high", "medium"]),
      gap_reason: z.string().trim().min(1),
      recommended_node_titles: z.array(z.string().trim().min(1)).default([]),
    })
  ),
  strengths: z.array(z.string().trim().min(1)).default([]),
  action_plan: z.array(z.string().trim().min(1)).min(1),
});

export type SkillGapOutput = z.infer<typeof SkillGapOutputSchema>;

export const JobMatchItemSchema = z.object({
  role_title: z.string().trim().min(1),
  match_tier: z.enum(["ready_now", "stretch", "future_target"]),
  readiness_score: z.number().int().min(0).max(100),
  matched_skills: z.array(z.string().trim().min(1)),
  missing_skills: z.array(z.string().trim().min(1)),
  recommended_tracks: z.array(z.string().trim().min(1)).default([]),
  reasoning: z.string().trim().min(1),
});

export const JobMatcherOutputSchema = z.object({
  overall_readiness_score: z.number().int().min(0).max(100),
  summary: z.string().trim().min(1),
  recommended_roles: z.array(JobMatchItemSchema).min(1).max(10),
});

export type JobMatcherOutput = z.infer<typeof JobMatcherOutputSchema>;

/**
 * POST /api/chat request payload
 */
export const ChatMessageInputSchema = z.object({
  question: z.string().trim().min(1, "Question cannot be empty").max(2000),
  roadmapId: z.string().uuid().optional(),
  focusedNodeTitle: z.string().trim().max(200).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(2000),
      })
    )
    .max(12)
    .default([]),
});

export type ChatMessageInput = z.infer<typeof ChatMessageInputSchema>;

export const ChatAnswerOutputSchema = z.object({
  answer: z.string().trim().min(1),
  follow_up_questions: z.array(z.string().trim().min(1)).max(4).default([]),
});

export type ChatAnswerOutput = z.infer<typeof ChatAnswerOutputSchema>;

/**
 * POST /api/resume/evaluate structured output
 */
export const ResumeEvaluationOutputSchema = z.object({
  resume_score: z.number().int().min(0).max(100),
  ats_compatibility: z.number().int().min(0).max(100),
  executive_summary: z.string().trim().min(1),
  detected_skills: z.array(z.string().trim().min(1)).default([]),
  recommended_roles: z.array(z.string().trim().min(1)).min(1).max(5),
  strengths: z.array(z.string().trim().min(1)).min(1),
  section_scores: z
    .array(
      z.object({
        section: z.string().trim().min(1),
        score: z.number().int().min(0).max(100),
        feedback: z.string().trim().min(1),
      })
    )
    .min(1),
  red_flags_and_gaps: z
    .array(
      z.object({
        issue: z.string().trim().min(1),
        severity: z.enum(["critical", "high", "medium"]),
        fix: z.string().trim().min(1),
      })
    )
    .default([]),
  bullet_rewrites: z
    .array(
      z.object({
        original: z.string().trim().min(1),
        improved: z.string().trim().min(1),
        impact_reason: z.string().trim().min(1),
      })
    )
    .default([]),
});

export type ResumeEvaluationOutput = z.infer<
  typeof ResumeEvaluationOutputSchema
>;
