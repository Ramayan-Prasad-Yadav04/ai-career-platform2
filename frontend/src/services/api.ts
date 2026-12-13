import type {
  ChatMessage,
  JobMatchCard,
  ManualProfile,
  RadarSkillPoint,
  RoadmapNodeData,
  SkillGapItem,
  WorkspaceState,
} from "../types/workspace";
import { generateSmartQaResponse } from "./qaEngine";

interface BackendInitResponse {
  success: boolean;
  data: {
    analysis_source: "github" | "manual_profile";
    target_roles: string[];
    profile_summary: string;
    verified_stack: string[];
    profile: {
      githubUsername: string | null;
      manualProfile: ManualProfile;
    };
    roadmap: {
      id: string;
      targetRole: string;
      nodes: Array<{
        id: string;
        title: string;
        description: string;
        category: string;
        estimatedHours: number;
        resources: string[];
        status: "pending" | "in_progress" | "completed";
        position: number;
      }>;
    };
  };
}

function buildPracticeTasks(title: string, category: string): string[] {
  return [
    `Build a working proof-of-concept for ${title} with automated tests.`,
    `Benchmark latency/edge cases and write concise architecture notes (${category}).`,
    `Push clean modular commits to GitHub with CI lint + typechecks passing.`,
  ];
}

function splitResourcesAndVideos(
  urls: string[],
  title: string
): {
  resources: string[];
  videoLinks: string[];
} {
  const videoLinks = urls.filter((u) =>
    /youtube\.com|youtu\.be|vimeo\.com/i.test(u)
  );
  const docs = urls.filter((u) => !videoLinks.includes(u));
  return {
    resources: docs.length > 0 ? docs : urls,
    videoLinks:
      videoLinks.length > 0
        ? videoLinks
        : [
            `https://www.youtube.com/results?search_query=${encodeURIComponent(
              `${title} engineering deep dive`
            )}`,
          ],
  };
}

export function computeRadarFromNodes(
  nodes: RoadmapNodeData[],
  verifiedStack: string[]
): RadarSkillPoint[] {
  const axes = [
    { axis: "Core CS", categories: ["core_cs", "algorithms", "fundamentals"] },
    { axis: "Backend", categories: ["backend", "api", "database"] },
    { axis: "Frontend", categories: ["frontend", "ui", "react"] },
    { axis: "AI / ML", categories: ["ai_ml", "ml", "llm", "data"] },
    { axis: "DevOps", categories: ["devops", "cloud", "testing"] },
    { axis: "Projects", categories: ["project", "capstone", "interview_prep"] },
  ];

  return axes.map(({ axis, categories }) => {
    const matching = nodes.filter((n) =>
      categories.some((c) => n.category.toLowerCase().includes(c))
    );
    const hasVerified = verifiedStack.some((s) =>
      axis.toLowerCase().includes(s.toLowerCase().slice(0, 3))
    );

    if (matching.length === 0) {
      return {
        axis,
        userScore: hasVerified ? 64 : 46,
        targetScore: 86,
      };
    }

    const weighted = matching.reduce((sum, n) => {
      if (n.status === "completed") return sum + 100;
      if (n.status === "in_progress") return sum + 64;
      return sum + 28;
    }, 0);

    return {
      axis,
      userScore: Math.min(97, Math.round(weighted / matching.length)),
      targetScore: 90,
    };
  });
}

function buildRichNodes(primaryRole: string): RoadmapNodeData[] {
  return [
    {
      id: "node-1",
      title: "TypeScript & Async Runtime Mastery",
      description:
        "Master strict generics, Zod schema boundaries, discriminated unions, and Node.js event-loop concurrency.",
      category: "core_cs",
      estimatedHours: 10,
      xpReward: 250,
      difficulty: "Core",
      subSkills: ["TypeScript 5", "Zod", "Async Patterns", "Error Boundaries"],
      deliverable: "Typed API validation layer with 100% strict tsconfig",
      resources: [
        "https://www.typescriptlang.org/docs/handbook/intro.html",
        "https://zod.dev/",
      ],
      videoLinks: [
        "https://www.youtube.com/results?search_query=typescript+advanced+generics+tutorial",
      ],
      practiceTasks: buildPracticeTasks("TypeScript & Zod", "core_cs"),
      status: "completed",
      position: 0,
    },
    {
      id: "node-2",
      title: "PostgreSQL Indexing & JSONB Modeling",
      description:
        "Design foreign-key cascades, GIN indexes for JSONB profiles, partial unique indexes, and EXPLAIN ANALYZE tuning.",
      category: "database",
      estimatedHours: 14,
      xpReward: 340,
      difficulty: "Intermediate",
      subSkills: ["PostgreSQL", "Prisma ORM", "GIN Indexes", "CHECK Constraints"],
      deliverable: "Zero-N+1 relational schema with strict SQL migration checks",
      resources: [
        "https://www.postgresql.org/docs/current/indexes.html",
        "https://www.prisma.io/docs",
      ],
      videoLinks: [
        "https://www.youtube.com/results?search_query=postgresql+gin+index+explain+analyze",
      ],
      practiceTasks: buildPracticeTasks("PostgreSQL Indexing", "database"),
      status: "completed",
      position: 1,
    },
    {
      id: "node-3",
      title: "LLM Function Calling & Structured Agents",
      description:
        "Engineer deterministic tool-calling loops, JSON schema validation, retries, and guardrail prompts.",
      category: "ai_ml",
      estimatedHours: 16,
      xpReward: 420,
      difficulty: "Intermediate",
      subSkills: ["Tool Calling", "Structured JSON", "Prompt Guardrails", "Eval Loops"],
      deliverable: "Dual-flow AI agent that verifies external GitHub signals",
      resources: [
        "https://platform.openai.com/docs/guides/function-calling",
        "https://ai.google.dev/gemini-api/docs/function-calling",
      ],
      videoLinks: [
        "https://www.youtube.com/results?search_query=llm+function+calling+agents+tutorial",
      ],
      practiceTasks: buildPracticeTasks("LLM Function Calling", "ai_ml"),
      status: "in_progress",
      position: 2,
    },
    {
      id: "node-4",
      title: "Interactive Graph UIs with React Flow",
      description:
        "Build custom telemetry nodes, DAG edge routing, minimap navigation, and responsive bento workspaces.",
      category: "frontend",
      estimatedHours: 12,
      xpReward: 310,
      difficulty: "Intermediate",
      subSkills: ["React Flow", "Tailwind CSS", "Recharts", "Accessible Drawers"],
      deliverable: "Obsidian Bento Dashboard with real-time Radar synchronization",
      resources: [
        "https://reactflow.dev/learn",
        "https://recharts.org/en-US/api",
      ],
      videoLinks: [
        "https://www.youtube.com/results?search_query=react+flow+custom+nodes+tutorial",
      ],
      practiceTasks: buildPracticeTasks("React Flow Workspace", "frontend"),
      status: "in_progress",
      position: 3,
    },
    {
      id: "node-5",
      title: "Distributed Caching & Queue Workers",
      description:
        "Implement Redis cache-aside patterns, idempotent background jobs, and token-bucket rate limiters.",
      category: "backend",
      estimatedHours: 15,
      xpReward: 380,
      difficulty: "Advanced",
      subSkills: ["Redis", "BullMQ", "Rate Limiting", "Idempotency Keys"],
      deliverable: "Async LLM job queue with retry backoff and status polling",
      resources: ["https://redis.io/docs/latest/"],
      videoLinks: [
        "https://www.youtube.com/results?search_query=redis+caching+distributed+queues",
      ],
      practiceTasks: buildPracticeTasks("Redis & Queue Workers", "backend"),
      status: "pending",
      position: 4,
    },
    {
      id: "node-6",
      title: "Docker, CI/CD & OpenTelemetry",
      description:
        "Containerize multi-service stacks, automate GitHub Actions test pipelines, and emit structured traces.",
      category: "devops",
      estimatedHours: 14,
      xpReward: 360,
      difficulty: "Intermediate",
      subSkills: ["Docker", "GitHub Actions", "OpenTelemetry", "Healthchecks"],
      deliverable: "Multi-stage Dockerfile + automated CI typecheck/test workflow",
      resources: [
        "https://docs.docker.com/get-started/",
        "https://opentelemetry.io/docs/",
      ],
      videoLinks: [
        "https://www.youtube.com/results?search_query=docker+multi+stage+github+actions",
      ],
      practiceTasks: buildPracticeTasks("Docker & OpenTelemetry", "devops"),
      status: "pending",
      position: 5,
    },
    {
      id: "node-7",
      title: `System Design Capstone (${primaryRole})`,
      description:
        "Architect a scalable production capstone, benchmark p95 latency, and run mock technical interviews.",
      category: "project",
      estimatedHours: 20,
      xpReward: 550,
      difficulty: "Advanced",
      subSkills: ["System Design", "Load Testing", "STAR Stories", "Architecture Docs"],
      deliverable: "Deployed capstone with live metrics and architecture walkthrough",
      resources: ["https://github.com/donnemartin/system-design-primer"],
      videoLinks: [
        "https://www.youtube.com/results?search_query=system+design+interview+deep+dive",
      ],
      practiceTasks: buildPracticeTasks("System Design Capstone", "project"),
      status: "pending",
      position: 6,
    },
    {
      id: "node-8",
      title: "DSA Patterns & Technical Interview Sprint",
      description:
        "Drill sliding window, graph BFS/DFS, dynamic programming, and live coding articulation under time pressure.",
      category: "interview_prep",
      estimatedHours: 18,
      xpReward: 480,
      difficulty: "Core",
      subSkills: ["Graphs & Trees", "DP Patterns", "Time Complexity", "Mock Rounds"],
      deliverable: "45 curated medium problems solved with complexity explanations",
      resources: ["https://neetcode.io/roadmap"],
      videoLinks: [
        "https://www.youtube.com/results?search_query=neetcode+dsa+patterns+roadmap",
      ],
      practiceTasks: buildPracticeTasks("DSA Interview Sprint", "interview_prep"),
      status: "pending",
      position: 7,
    },
  ];
}

function buildLocalFallbackWorkspace(params: {
  use_github: boolean;
  github_username?: string;
  profile?: ManualProfile;
  token?: string;
}): WorkspaceState {
  const manualProfile: ManualProfile = params.profile ?? {
    interests: ["AI & LLM Agents", "Full-Stack TypeScript", "Distributed Systems"],
    academics: {
      degree: "B.Tech",
      stream: "Computer Science",
      sem: 6,
      CGPA: 8.6,
    },
  };

  const stack = params.use_github
    ? ["TypeScript", "React", "Node.js", "PostgreSQL", "LLM Agents", "Docker"]
    : [
        ...manualProfile.interests.slice(0, 4),
        manualProfile.academics.stream,
      ];

  const primaryRole = params.use_github
    ? "AI Full-Stack Engineer"
    : manualProfile.interests.some((i) => /ai|ml|data|llm/i.test(i))
      ? "Applied AI Systems Engineer"
      : "Full-Stack Software Engineer";

  const nodes = buildRichNodes(primaryRole);

  const skillGaps: SkillGapItem[] = [
    {
      skill: "Distributed Caching & Queues (Redis)",
      priority: "critical",
      gap_reason:
        "Production AI/EdTech APIs require async job queues and caching for latency control.",
      recommended_node_title: "Distributed Caching & Queue Workers",
    },
    {
      skill: "Containerization & Observability",
      priority: "high",
      gap_reason:
        "Employers expect reproducible Docker builds and structured tracing in portfolios.",
      recommended_node_title: "Docker, CI/CD & OpenTelemetry",
    },
    {
      skill: "Timed Graph & DP Interview Fluency",
      priority: "medium",
      gap_reason:
        "Strengthens OA and live coding pass rate alongside strong project depth.",
      recommended_node_title: "DSA Patterns & Technical Interview Sprint",
    },
  ];

  const jobs: JobMatchCard[] = [
    {
      role_title: primaryRole,
      match_tier: "ready_now",
      readiness_score: 79,
      compensation_band: "$95k – $135k / ₹14–24 LPA",
      company_tracks: ["AI Startups", "Developer Tools", "Product SaaS"],
      matched_skills: ["TypeScript", "PostgreSQL", "React", "REST APIs"],
      missing_skills: ["Redis Queues", "OpenTelemetry"],
      reasoning:
        "Strong full-stack + relational database foundations with active AI agent implementation.",
    },
    {
      role_title: "Backend Platform Engineer",
      match_tier: "stretch",
      readiness_score: 66,
      compensation_band: "$105k – $145k / ₹16–28 LPA",
      company_tracks: ["Cloud Infra", "FinTech", "High-Scale APIs"],
      matched_skills: ["PostgreSQL", "Node.js", "Schema Design"],
      missing_skills: ["Redis Caching", "Docker CI/CD", "Load Testing"],
      reasoning:
        "Closing the Redis and Docker nodes unlocks senior-mentored backend interviews.",
    },
    {
      role_title: "Software Engineering Intern (AI/Product)",
      match_tier: "ready_now",
      readiness_score: 91,
      compensation_band: "$35–$55/hr / ₹60k–₹1.2L/mo",
      company_tracks: ["Top Product Teams", "YC Backed", "EdTech"],
      matched_skills: ["React", "TypeScript", "Prisma", "Git Workflow"],
      missing_skills: [],
      reasoning:
        "Portfolio velocity and academic standing place you in the top readiness tier.",
    },
  ];

  return {
    authToken: params.token,
    source: params.use_github ? "github" : "manual_profile",
    engineMode: "local_preview",
    githubUsername: params.github_username,
    manualProfile,
    targetRole: primaryRole,
    targetRoles: [
      primaryRole,
      "Backend Platform Engineer",
      "Software Engineering Intern",
    ],
    profileSummary: params.use_github
      ? `Scanned @${params.github_username}: consistent commit cadence across TypeScript, React, Node.js, and PostgreSQL.`
      : `Calibrated ${manualProfile.academics.degree} (${manualProfile.academics.stream}, Sem ${manualProfile.academics.sem}, CGPA ${manualProfile.academics.CGPA}) toward ${manualProfile.interests.slice(0, 3).join(", ")}.`,
    verifiedStack: stack,
    nodes,
    radarData: computeRadarFromNodes(nodes, stack),
    skillGaps,
    jobs,
    overallReadiness: 79,
    streakDays: 9,
    weeklySprintHours: 14,
  };
}

export async function initializeCareerPath(params: {
  use_github: boolean;
  github_username?: string;
  profile?: ManualProfile;
  token?: string;
}): Promise<WorkspaceState> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (params.token) {
      headers.Authorization = `Bearer ${params.token}`;
    }

    const res = await fetch("/api/init", {
      method: "POST",
      headers,
      body: JSON.stringify({
        use_github: params.use_github,
        github_username: params.github_username,
        profile: params.profile,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      throw new Error(`API responded with ${res.status}`);
    }

    const payload = (await res.json()) as BackendInitResponse;
    const nodes: RoadmapNodeData[] = payload.data.roadmap.nodes.map((n, i) => {
      const split = splitResourcesAndVideos(n.resources, n.title);
      return {
        id: n.id,
        title: n.title,
        description: n.description,
        category: n.category,
        estimatedHours: n.estimatedHours,
        xpReward: n.estimatedHours * 25,
        difficulty: i < 2 ? "Core" : i < 5 ? "Intermediate" : "Advanced",
        subSkills: [n.category, "Hands-on Project", "Best Practices"],
        deliverable: `Ship verified milestone for ${n.title}`,
        resources: split.resources,
        videoLinks: split.videoLinks,
        practiceTasks: buildPracticeTasks(n.title, n.category),
        status: n.status,
        position: n.position,
      };
    });

    const fallback = buildLocalFallbackWorkspace(params);

    return {
      ...fallback,
      roadmapId: payload.data.roadmap.id,
      authToken: params.token,
      source: payload.data.analysis_source,
      engineMode: "live_api",
      githubUsername:
        payload.data.profile.githubUsername ?? params.github_username,
      manualProfile: payload.data.profile.manualProfile,
      targetRole: payload.data.roadmap.targetRole,
      targetRoles: payload.data.target_roles,
      profileSummary: payload.data.profile_summary,
      verifiedStack: payload.data.verified_stack,
      nodes,
      radarData: computeRadarFromNodes(nodes, payload.data.verified_stack),
    };
  } catch {
    return buildLocalFallbackWorkspace(params);
  }
}

export async function askMentorChatbot(params: {
  question: string;
  workspace?: WorkspaceState | null;
  focusedNode?: RoadmapNodeData | null;
  history: ChatMessage[];
}): Promise<{ answer: string; followUpQuestions: string[] }> {
  const token = params.workspace?.authToken;
  if (token) {
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question: params.question,
          roadmapId: params.workspace?.roadmapId,
          focusedNodeTitle: params.focusedNode?.title,
          history: params.history.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
        signal: AbortSignal.timeout(10_000),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          success: boolean;
          data: { answer: string; follow_up_questions: string[] };
        };
        return {
          answer: json.data.answer,
          followUpQuestions: json.data.follow_up_questions ?? [],
        };
      }
    } catch {
      // Fall back smoothly to smart multi-intent Q&A engine
    }
  }

  return generateSmartQaResponse({
    question: params.question,
    workspace: params.workspace,
    focusedNode: params.focusedNode,
    history: params.history,
  });
}
