import OpenAI from "openai";
import type {
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from "openai/resources/chat/completions";
import { z } from "zod";
import { env } from "../config/env.js";
import {
  ChatAnswerOutputSchema,
  GeneratedRoadmapOutputSchema,
  JobMatcherOutputSchema,
  ResumeEvaluationOutputSchema,
  SkillGapOutputSchema,
  type ChatAnswerOutput,
  type GeneratedRoadmapOutput,
  type JobMatcherOutput,
  type ResumeEvaluationOutput,
  type SkillGapOutput,
} from "../types/api.js";
import { AppError, UpstreamError } from "../types/errors.js";
import type { ManualProfile } from "../types/profile.js";
import { githubService, type GitHubService, type VerifiedCodingStack } from "./github.service.js";

const GITHUB_TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "get_github_repos",
      description:
        "Fetch a user's GitHub repositories with languages, topics, stars, forks, and push timestamps.",
      parameters: {
        type: "object",
        properties: {
          username: { type: "string", description: "GitHub username" },
          limit: {
            type: "integer",
            description: "Max repositories to fetch (1-30)",
          },
        },
        required: ["username"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_github_commit_frequency",
      description:
        "Analyze commit frequency, recent push events, active days, and coding consistency for a GitHub user.",
      parameters: {
        type: "object",
        properties: {
          username: { type: "string", description: "GitHub username" },
          repo_names: {
            type: "array",
            items: { type: "string" },
            description: "Optional specific repo names to inspect commits for",
          },
        },
        required: ["username"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "verify_coding_stack",
      description:
        "Verify the user's primary programming languages, frameworks, and original project count from GitHub.",
      parameters: {
        type: "object",
        properties: {
          username: { type: "string", description: "GitHub username" },
        },
        required: ["username"],
      },
    },
  },
];

const ROADMAP_JSON_CONTRACT = `Return ONLY valid JSON matching this exact structure:
{
  "target_roles": ["string (1-5 recommended career roles)"],
  "primary_target_role": "string (the #1 best-fit target role)",
  "profile_summary": "string (concise 2-3 sentence assessment of current level)",
  "verified_stack": ["string (confirmed languages/skills)"],
  "nodes": [
    {
      "title": "string (3-100 chars)",
      "description": "string (clear actionable learning objective & mini-project)",
      "category": "string (e.g. 'core_cs', 'backend', 'frontend', 'ai_ml', 'devops', 'project', 'interview_prep')",
      "estimated_hours": integer (between 1 and 200),
      "resources": ["https://... (1 to 5 real, reputable HTTP/HTTPS documentation/course URLs)"]
    }
  ]
}
Requirements:
- Include 6 to 12 sequential roadmap nodes ordered from foundational gaps to capstone/interview readiness.
- Every resource URL MUST start with https:// or http://.`;

export class LlmService {
  private client: OpenAI | null = null;

  constructor(private readonly github: GitHubService = githubService) {}

  private getClient(): OpenAI {
    if (!env.LLM_API_KEY) {
      throw new AppError(
        503,
        "LLM_NOT_CONFIGURED",
        "LLM_API_KEY is not configured in environment variables"
      );
    }
    if (!this.client) {
      this.client = new OpenAI({
        apiKey: env.LLM_API_KEY,
        baseURL: env.LLM_BASE_URL,
      });
    }
    return this.client;
  }

  private extractJsonObject(raw: string): unknown {
    const trimmed = raw.trim();
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const jsonText = fenceMatch?.[1] ? fenceMatch[1].trim() : trimmed;
    return JSON.parse(jsonText);
  }

  private parseWithSchema<T>(
    raw: string,
    schema: z.ZodType<T, z.ZodTypeDef, unknown>
  ): T {
    try {
      const parsedJson = this.extractJsonObject(raw);
      return schema.parse(parsedJson);
    } catch (err) {
      throw new UpstreamError(
        `LLM returned invalid structured output: ${err instanceof Error ? err.message : "parse error"}`,
        502
      );
    }
  }

  private async executeGitHubTool(
    name: string,
    rawArgs: string
  ): Promise<unknown> {
    let args: Record<string, unknown>;
    try {
      args = JSON.parse(rawArgs || "{}") as Record<string, unknown>;
    } catch {
      return { error: "Invalid JSON arguments passed to tool" };
    }

    const username =
      typeof args.username === "string" ? args.username.trim() : "";
    if (!username) {
      return { error: "Missing required 'username' argument" };
    }

    switch (name) {
      case "get_github_repos": {
        const limit = typeof args.limit === "number" ? args.limit : 15;
        return await this.github.fetchUserRepos(username, limit);
      }
      case "get_github_commit_frequency": {
        const repoNames = Array.isArray(args.repo_names)
          ? args.repo_names.filter((r): r is string => typeof r === "string")
          : undefined;
        return await this.github.fetchCommitFrequency(username, repoNames);
      }
      case "verify_coding_stack": {
        return await this.github.verifyCodingStack(username);
      }
      default:
        return { error: `Unknown tool: ${name}` };
    }
  }

  /**
   * Dual-Flow Path A:
   * Uses LLM structured function calling to inspect GitHub repositories,
   * commit frequency, and coding stack, then synthesizes target roles + roadmap.
   */
  async generateRoadmapFromGitHub(
    githubUsername: string,
    preferredTargetRole?: string,
    optionalProfile?: ManualProfile
  ): Promise<GeneratedRoadmapOutput> {
    const client = this.getClient();

    const messages: ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: `You are CareerPath AI's Senior Career & Curriculum Architect.
You MUST call the provided GitHub inspection tools (get_github_repos, get_github_commit_frequency, verify_coding_stack) to gather empirical evidence about the student's repositories, commit consistency, and verified coding stack BEFORE generating the roadmap.
Once you have tool results, ${ROADMAP_JSON_CONTRACT}`,
      },
      {
        role: "user",
        content: JSON.stringify({
          task: "Analyze GitHub coding profile and build personalized CareerPath AI roadmap",
          github_username: githubUsername,
          preferred_target_role: preferredTargetRole ?? null,
          supplementary_profile: optionalProfile ?? null,
        }),
      },
    ];

    const maxToolRounds = 6;
    for (let round = 0; round < maxToolRounds; round++) {
      const completion = await client.chat.completions.create({
        model: env.LLM_MODEL,
        messages,
        tools: GITHUB_TOOLS,
        tool_choice: round === 0 ? "required" : "auto",
        temperature: 0.2,
      });

      const choice = completion.choices[0];
      if (!choice) {
        throw new UpstreamError("LLM returned empty completion choice");
      }

      const assistantMsg = choice.message;
      messages.push(assistantMsg);

      const toolCalls = assistantMsg.tool_calls;
      if (toolCalls && toolCalls.length > 0) {
        const toolResults = await Promise.all(
          toolCalls.map(async (tc) => {
            const output = await this.executeGitHubTool(
              tc.function.name,
              tc.function.arguments
            );
            return {
              role: "tool" as const,
              tool_call_id: tc.id,
              content: JSON.stringify(output),
            };
          })
        );
        messages.push(...toolResults);
        continue;
      }

      if (assistantMsg.content) {
        try {
          return this.parseWithSchema(
            assistantMsg.content,
            GeneratedRoadmapOutputSchema
          );
        } catch {
          // Request one strict JSON-formatted repair turn if prose wrapped the JSON
          const repaired = await client.chat.completions.create({
            model: env.LLM_MODEL,
            messages: [
              ...messages,
              {
                role: "user",
                content: `Convert your analysis into strict JSON only.\n${ROADMAP_JSON_CONTRACT}`,
              },
            ],
            response_format: { type: "json_object" },
            temperature: 0.1,
          });
          const repairedContent = repaired.choices[0]?.message?.content ?? "";
          return this.parseWithSchema(
            repairedContent,
            GeneratedRoadmapOutputSchema
          );
        }
      }
    }

    throw new UpstreamError(
      "LLM exceeded maximum function-calling rounds without returning a roadmap"
    );
  }

  /**
   * Dual-Flow Path B:
   * Analyzes manual academic & interest profile directly and produces target roles + roadmap.
   */
  async generateRoadmapFromProfile(
    profile: ManualProfile,
    preferredTargetRole?: string
  ): Promise<GeneratedRoadmapOutput> {
    const client = this.getClient();

    const completion = await client.chat.completions.create({
      model: env.LLM_MODEL,
      response_format: { type: "json_object" },
      temperature: 0.25,
      messages: [
        {
          role: "system",
          content: `You are CareerPath AI's Senior Career & Curriculum Architect.
Analyze the student's academic background (degree, stream, semester, CGPA) and stated interests to recommend realistic target tech roles and a structured learning roadmap.
${ROADMAP_JSON_CONTRACT}`,
        },
        {
          role: "user",
          content: JSON.stringify({
            task: "Analyze student academic profile & interests and generate personalized roadmap",
            profile,
            preferred_target_role: preferredTargetRole ?? null,
          }),
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new UpstreamError("LLM returned empty response for profile analysis");
    }

    return this.parseWithSchema(content, GeneratedRoadmapOutputSchema);
  }

  async analyzeSkillGap(input: {
    targetRole: string;
    profile: ManualProfile | null;
    githubUsername: string | null;
    githubStack: VerifiedCodingStack | null;
    completedNodes: Array<{ title: string; category: string; estimatedHours: number }>;
    inProgressNodes: Array<{ title: string; category: string; estimatedHours: number }>;
    pendingNodes: Array<{ title: string; category: string; estimatedHours: number }>;
  }): Promise<SkillGapOutput> {
    const client = this.getClient();

    const completion = await client.chat.completions.create({
      model: env.LLM_MODEL,
      response_format: { type: "json_object" },
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: `You are CareerPath AI's Skill-Gap Evaluation Engine.
Compare the student's current verified skills (completed roadmap nodes, GitHub coding stack, academic stream) against industry expectations for the target role and remaining pending nodes.
Return ONLY valid JSON matching:
{
  "target_role": "string",
  "summary": "string",
  "current_skills": [
    { "skill": "string", "proficiency": "beginner|intermediate|advanced", "evidence": "string" }
  ],
  "missing_skills": [
    { "skill": "string", "priority": "critical|high|medium", "gap_reason": "string", "recommended_node_titles": ["string"] }
  ],
  "strengths": ["string"],
  "action_plan": ["string"]
}`,
        },
        {
          role: "user",
          content: JSON.stringify(input),
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new UpstreamError("LLM returned empty response for skill-gap analysis");
    }

    return this.parseWithSchema(content, SkillGapOutputSchema);
  }

  async matchJobs(input: {
    targetRole: string;
    profile: ManualProfile | null;
    githubUsername: string | null;
    githubStack: VerifiedCodingStack | null;
    completionPct: number;
    completedNodeTitles: string[];
    pendingNodeTitles: string[];
    location?: string;
    experienceLevel?: string;
  }): Promise<JobMatcherOutput> {
    const client = this.getClient();

    const completion = await client.chat.completions.create({
      model: env.LLM_MODEL,
      response_format: { type: "json_object" },
      temperature: 0.25,
      messages: [
        {
          role: "system",
          content: `You are CareerPath AI's Job Matcher & Readiness Scorer.
Evaluate the student's verified coding stack, completed roadmap progress, and academic profile to match realistic job/internship roles and calculate an honest readiness score (0-100).
Return ONLY valid JSON matching:
{
  "overall_readiness_score": integer (0-100),
  "summary": "string",
  "recommended_roles": [
    {
      "role_title": "string",
      "match_tier": "ready_now|stretch|future_target",
      "readiness_score": integer (0-100),
      "matched_skills": ["string"],
      "missing_skills": ["string"],
      "recommended_tracks": ["string"],
      "reasoning": "string"
    }
  ]
}`,
        },
        {
          role: "user",
          content: JSON.stringify(input),
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new UpstreamError("LLM returned empty response for job matching");
    }

    return this.parseWithSchema(content, JobMatcherOutputSchema);
  }

  async answerCareerQuestion(input: {
    question: string;
    targetRole: string | null;
    profile: ManualProfile | null;
    githubUsername: string | null;
    focusedNodeTitle?: string;
    roadmapSummary?: Array<{ title: string; status: string; category: string }>;
    history: Array<{ role: "user" | "assistant"; content: string }>;
  }): Promise<ChatAnswerOutput> {
    const client = this.getClient();

    const completion = await client.chat.completions.create({
      model: env.LLM_MODEL,
      response_format: { type: "json_object" },
      temperature: 0.35,
      messages: [
        {
          role: "system",
          content: `You are CareerPath AI Mentor, an expert Senior Engineer and Career Coach.
Answer the student's question directly, practically, and concisely using their profile, target role, and roadmap context.
Return ONLY valid JSON matching:
{
  "answer": "string (clear, structured, actionable answer)",
  "follow_up_questions": ["string (2-3 helpful next questions the user can click)"]
}`,
        },
        ...input.history.map((h) => ({
          role: h.role,
          content: h.content,
        })),
        {
          role: "user",
          content: JSON.stringify({
            question: input.question,
            context: {
              target_role: input.targetRole,
              github_username: input.githubUsername,
              profile: input.profile,
              focused_node: input.focusedNodeTitle ?? null,
              roadmap_nodes: input.roadmapSummary ?? [],
            },
          }),
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new UpstreamError("LLM returned empty response for career chat");
    }

    return this.parseWithSchema(content, ChatAnswerOutputSchema);
  }

  async evaluateResume(input: {
    resumeText: string;
    targetRole: string | null;
    profile: ManualProfile | null;
  }): Promise<ResumeEvaluationOutput> {
    const client = this.getClient();

    const completion = await client.chat.completions.create({
      model: env.LLM_MODEL,
      response_format: { type: "json_object" },
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: `You are CareerPath AI's Principal Technical Recruiter & Resume Evaluator.
Evaluate the student's PDF resume text thoroughly for ATS readiness, quantified impact, technical depth, and alignment with their target role.
Return ONLY valid JSON matching:
{
  "resume_score": integer (0-100),
  "ats_compatibility": integer (0-100),
  "executive_summary": "string",
  "detected_skills": ["string"],
  "recommended_roles": ["string"],
  "strengths": ["string"],
  "section_scores": [
    { "section": "string", "score": integer (0-100), "feedback": "string" }
  ],
  "red_flags_and_gaps": [
    { "issue": "string", "severity": "critical|high|medium", "fix": "string" }
  ],
  "bullet_rewrites": [
    { "original": "string", "improved": "string", "impact_reason": "string" }
  ]
}`,
        },
        {
          role: "user",
          content: JSON.stringify({
            target_role: input.targetRole,
            profile: input.profile,
            resume_text: input.resumeText.slice(0, 14_000),
          }),
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new UpstreamError(
        "LLM returned empty response for resume evaluation"
      );
    }

    return this.parseWithSchema(content, ResumeEvaluationOutputSchema);
  }
}

export const llmService = new LlmService();
