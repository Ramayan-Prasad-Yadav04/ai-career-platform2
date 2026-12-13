import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import { env } from "../src/config/env.js";
import { authMiddleware } from "../src/middleware/auth.middleware.js";
import { InitOnboardingSchema } from "../src/types/api.js";
import { OnboardingService } from "../src/services/onboarding.service.js";
import { AnalysisService } from "../src/services/analysis.service.js";
import { JobService } from "../src/services/job.service.js";
import type { LlmService } from "../src/services/llm.service.js";
import type { GitHubService } from "../src/services/github.service.js";

const TEST_USER_ID = "11111111-1111-4111-8111-111111111111";
const TEST_ROADMAP_ID = "22222222-2222-4222-8222-222222222222";

function runAuthMiddleware(authHeader?: string) {
  const req = { headers: authHeader ? { authorization: authHeader } : {} } as Request;
  const res = {} as Response;
  let capturedErr: unknown = null;
  const next: NextFunction = (err?: unknown) => {
    capturedErr = err ?? null;
  };
  authMiddleware(req, res, next);
  return { req, err: capturedErr };
}

test("authMiddleware rejects missing Bearer header", () => {
  const { req, err } = runAuthMiddleware();
  assert.ok(err instanceof Error);
  assert.equal((err as { statusCode?: number }).statusCode, 401);
  assert.equal(req.user, undefined);
});

test("authMiddleware extracts user id and role from valid JWT", () => {
  const token = jwt.sign(
    { sub: TEST_USER_ID, email: "student@edu.in", role: "student" },
    env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  const { req, err } = runAuthMiddleware(`Bearer ${token}`);
  assert.equal(err, null);
  assert.deepEqual(req.user, {
    id: TEST_USER_ID,
    email: "student@edu.in",
    role: "student",
  });
});

test("InitOnboardingSchema enforces dual-flow conditional requirements", () => {
  const missingGithub = InitOnboardingSchema.safeParse({ use_github: true });
  assert.equal(missingGithub.success, false);

  const missingProfile = InitOnboardingSchema.safeParse({ use_github: false });
  assert.equal(missingProfile.success, false);

  const validGithub = InitOnboardingSchema.safeParse({
    use_github: true,
    github_username: "torvalds",
  });
  assert.equal(validGithub.success, true);

  const validManual = InitOnboardingSchema.safeParse({
    use_github: false,
    profile: {
      interests: ["Backend Engineering", "Distributed Systems"],
      academics: { degree: "B.Tech", stream: "CSE", sem: 6, CGPA: 8.7 },
    },
  });
  assert.equal(validManual.success, true);
});

test("OnboardingService runs GitHub flow and persists roadmap in transaction", async () => {
  let archivedPrevious = false;
  let createdTargetRole = "";
  let createdNodeCount = 0;

  const mockTx = {
    userProfile: {
      upsert: async (args: { create: Record<string, unknown> }) => ({
        id: "33333333-3333-4333-8333-333333333333",
        ...args.create,
      }),
    },
    roadmap: {
      updateMany: async () => {
        archivedPrevious = true;
        return { count: 1 };
      },
      create: async (args: {
        data: {
          targetRole: string;
          nodes: { create: Array<Record<string, unknown>> };
        };
      }) => {
        createdTargetRole = args.data.targetRole;
        createdNodeCount = args.data.nodes.create.length;
        return {
          id: TEST_ROADMAP_ID,
          userId: TEST_USER_ID,
          targetRole: args.data.targetRole,
          status: "active",
          nodes: args.data.nodes.create,
        };
      },
    },
  };

  const mockDb = {
    user: {
      findUnique: async () => ({
        id: TEST_USER_ID,
        email: "a@b.com",
        role: "student",
        profile: null,
      }),
    },
    $transaction: async <T>(fn: (tx: typeof mockTx) => Promise<T>) => fn(mockTx),
  };

  const mockLlm = {
    generateRoadmapFromGitHub: async () => ({
      target_roles: ["Backend Engineer", "Platform Engineer"],
      primary_target_role: "Backend Engineer",
      profile_summary: "Strong TypeScript & PostgreSQL foundations.",
      verified_stack: ["TypeScript", "Node.js", "PostgreSQL"],
      nodes: [
        {
          title: "PostgreSQL Indexing & Query Plans",
          description: "Master EXPLAIN ANALYZE and composite indexes.",
          category: "database",
          estimated_hours: 12,
          resources: ["https://www.postgresql.org/docs/current/indexes.html"],
        },
        {
          title: "Distributed Caching with Redis",
          description: "Implement cache-aside and rate limiting.",
          category: "backend",
          estimated_hours: 10,
          resources: ["https://redis.io/docs/latest/"],
        },
        {
          title: "Observability & OpenTelemetry",
          description: "Instrument structured logs and distributed traces.",
          category: "devops",
          estimated_hours: 8,
          resources: ["https://opentelemetry.io/docs/"],
        },
      ],
    }),
  } as unknown as LlmService;

  const service = new OnboardingService(mockDb as never, mockLlm);
  const result = await service.initializeOnboarding(TEST_USER_ID, {
    use_github: true,
    github_username: "octocat",
  });

  assert.equal(result.analysis_source, "github");
  assert.equal(archivedPrevious, true);
  assert.equal(createdTargetRole, "Backend Engineer");
  assert.equal(createdNodeCount, 3);
  assert.deepEqual(result.target_roles, ["Backend Engineer", "Platform Engineer"]);
});

test("AnalysisService and JobService compute metrics and return LLM insights", async () => {
  const fakeRoadmap = {
    id: TEST_ROADMAP_ID,
    userId: TEST_USER_ID,
    targetRole: "Backend Engineer",
    status: "active",
    nodes: [
      { title: "REST APIs", category: "backend", estimatedHours: 10, status: "completed" },
      { title: "Docker", category: "devops", estimatedHours: 10, status: "pending" },
    ],
  };

  const mockDb = {
    userProfile: {
      findUnique: async () => ({
        userId: TEST_USER_ID,
        githubUsername: null,
        manualProfile: {
          interests: ["Backend"],
          academics: { degree: "B.Tech", stream: "CSE", sem: 6, CGPA: 8.5 },
        },
      }),
    },
    roadmap: {
      findFirst: async () => fakeRoadmap,
    },
  };

  const mockLlm = {
    analyzeSkillGap: async () => ({
      target_role: "Backend Engineer",
      summary: "50% through core roadmap.",
      current_skills: [
        { skill: "REST APIs", proficiency: "intermediate", evidence: "Completed node" },
      ],
      missing_skills: [
        {
          skill: "Docker",
          priority: "high",
          gap_reason: "Required for containerized deployments",
          recommended_node_titles: ["Docker"],
        },
      ],
      strengths: ["API Design"],
      action_plan: ["Complete Docker node next"],
    }),
    matchJobs: async () => ({
      overall_readiness_score: 68,
      summary: "Ready for internships, close to junior backend roles.",
      recommended_roles: [
        {
          role_title: "Backend Developer Intern",
          match_tier: "ready_now",
          readiness_score: 82,
          matched_skills: ["REST APIs"],
          missing_skills: ["Docker"],
          recommended_tracks: ["SaaS Backend"],
          reasoning: "Solid API fundamentals.",
        },
      ],
    }),
  } as unknown as LlmService;

  const mockGithub = {} as GitHubService;

  const analysisSvc = new AnalysisService(mockDb as never, mockLlm, mockGithub);
  const analysisRes = await analysisSvc.getSkillGapAnalysis(TEST_USER_ID);
  assert.equal(analysisRes.metrics.completion_percentage, 50);
  assert.equal(analysisRes.analysis.missing_skills[0]?.skill, "Docker");

  const jobSvc = new JobService(mockDb as never, mockLlm, mockGithub);
  const jobsRes = await jobSvc.matchJobsForUser(TEST_USER_ID, {});
  assert.equal(jobsRes.overall_readiness_score, 68);
  assert.equal(jobsRes.recommended_roles[0]?.role_title, "Backend Developer Intern");
});
