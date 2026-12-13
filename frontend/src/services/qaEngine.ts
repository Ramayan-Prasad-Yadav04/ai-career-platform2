import type {
  ChatMessage,
  RoadmapNodeData,
  WorkspaceState,
} from "../types/workspace";

export interface QaResult {
  answer: string;
  followUpQuestions: string[];
}

interface IntentCandidate {
  id: string;
  score: number;
  build: () => QaResult;
}

function countMatches(text: string, patterns: RegExp[]): number {
  let score = 0;
  for (const p of patterns) {
    if (p.test(text)) score += 2;
  }
  return score;
}

function extractMainSubject(question: string): string {
  const cleaned = question
    .replace(
      /\b(what|how|why|when|where|which|should|could|would|can|do|does|is|are|am|i|me|my|the|a|an|for|to|of|in|on|with|about|tell|explain|give|please|karu|kaise|kya|batao|bata|mujhe|hai|ho)\b/gi,
      " "
    )
    .replace(/[?!.,'"]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned.length >= 2 ? cleaned : "your career roadmap";
}

export function generateSmartQaResponse(params: {
  question: string;
  workspace?: WorkspaceState | null;
  focusedNode?: RoadmapNodeData | null;
  history: ChatMessage[];
}): QaResult {
  const raw = params.question.trim();
  const q = raw.toLowerCase();
  const ws = params.workspace;
  const node = params.focusedNode;

  const previousAssistantAnswers = new Set(
    params.history
      .filter((m) => m.role === "assistant")
      .map((m) => m.content.trim())
  );

  const candidates: IntentCandidate[] = [];

  // 1. Greetings & Meta capability
  const greetScore = countMatches(q, [
    /^(hi|hello|hey|hlo|namaste|yo|hola)\b/i,
    /\b(who are you|what can you do|kya kar sakte|help me)\b/i,
  ]);
  if (greetScore > 0) {
    candidates.push({
      id: "greeting",
      score: greetScore + (raw.split(/\s+/).length <= 4 ? 3 : 0),
      build: () => ({
        answer: ws
          ? `Hey! I'm your **CareerPath AI Mentor** tracking your **${ws.targetRole}** roadmap (**${ws.overallReadiness}% readiness**).\n\nAsk me specific questions like:\n• **"Which skill gap should I fix first?"**\n• **"How do I prepare for ${ws.targetRole} interviews?"**\n• **"Compare React vs Next.js or Docker vs Kubernetes"**`
          : `Hey! I'm **CareerPath AI Mentor**. Tell me what you're aiming for and I'll give you concrete guidance!\n\nYou can ask me about:\n• **Choosing Connect GitHub vs. Custom Profile**\n• **DSA vs. Full-Stack / AI project balance**\n• **Tech stacks (React, Node, PostgreSQL, Docker, LLM Agents)**\n• **Internships, resumes, CGPA, and salary benchmarks**`,
        followUpQuestions: ws
          ? [
              "What is my highest-leverage skill gap?",
              "Give me a 2-hour focus sprint for today",
              "How do I crack interviews for my target role?",
            ]
          : [
              "Should I connect GitHub or build a custom profile?",
              "What skills matter most for an AI Full-Stack role?",
              "How should I balance DSA and projects in college?",
            ],
      }),
    });
  }

  // 2. Onboarding Dual Flow: Connect GitHub vs Build Custom Profile
  const onboardingScore = countMatches(q, [
    /\b(connect github|custom profile|build custom|dual flow|onboarding)\b/i,
    /\b(github|profile)\b.*\b(or|vs|choose|better|which|select)\b/i,
  ]);
  if (onboardingScore > 0) {
    candidates.push({
      id: "onboarding_flow",
      score: onboardingScore + 2,
      build: () => ({
        answer: `Choosing between **Connect GitHub** vs. **Build Custom Profile**:\n\n• **Choose Connect GitHub** if you have **3+ public repositories** or active recent commits—our AI agent inspects your real languages, commit cadence, and dependencies to skip topics you already know.\n• **Choose Build Custom Profile** if your projects are **private**, you're early in college, or you want a roadmap tuned directly to your **Degree, Stream, Semester, and CGPA**.\n• **Pro Tip:** You can start with either flow and click **Re-Scan Profile** anytime to switch or refresh!`,
        followUpQuestions: [
          "What does the GitHub scanner actually check?",
          "How does CGPA affect my roadmap?",
          "Which career track has the fastest hiring demand?",
        ],
      }),
    });
  }

  // 3. Frontend vs Backend vs Full-Stack
  const stackChoiceScore = countMatches(q, [
    /\b(frontend|backend|full[- ]?stack|web dev|mern|next\.?js)\b/i,
    /\b(react|angular|vue|express|nestjs|fastapi|django)\b/i,
  ]);
  if (stackChoiceScore > 0) {
    candidates.push({
      id: "web_stack",
      score: stackChoiceScore + 1,
      build: () => ({
        answer: `**Full-Stack & Web Architecture Strategy:**\n\n• **Frontend Core:** Master **TypeScript + React + Tailwind CSS** with strong async state, accessibility, and performance profiling (Next.js App Router for SSR/SEO).\n• **Backend Core:** Pair **Node.js (Express/NestJS) or Python (FastAPI)** with **PostgreSQL + Prisma** and **Redis** for caching/queues.\n• **What interviewers test:** Not just CRUD—be ready to explain **JWT auth flows, SQL indexing, rate limiting, and clean error handling**.`,
        followUpQuestions: [
          "How should I learn PostgreSQL and Prisma deeply?",
          "Give me a strong Full-Stack capstone idea",
          "How do I balance DSA with Web Development?",
        ],
      }),
    });
  }

  // 4. AI / ML / GenAI / LLM Agents
  const aiScore = countMatches(q, [
    /\b(ai|ml|machine learning|deep learning|llm|genai|rag|agent|langchain|vector|openai|gemini|data science)\b/i,
  ]);
  if (aiScore > 0) {
    candidates.push({
      id: "ai_engineering",
      score: aiScore + 2,
      build: () => ({
        answer: `**Breaking into Applied AI & LLM Engineering:**\n\n• **Core Stack:** Python or TypeScript + **Structured Outputs (Zod / JSON Schema)** + **Function/Tool Calling** + **RAG (pgvector / Qdrant)**.\n• **What sets top candidates apart:** Evaluation pipelines (**evals**), latency caching, hallucination guardrails, and streaming UX—not just wrapping a chat API.\n• **Best Proof-of-Work:** Build an end-to-end tool-using agent backed by PostgreSQL that automates a real workflow with measurable accuracy.`,
        followUpQuestions: [
          "How do LLM function calling agents work in production?",
          "Python vs TypeScript for AI engineering?",
          "What projects impress AI startup recruiters?",
        ],
      }),
    });
  }

  // 5. DSA vs Development / Interview Coding Rounds
  const dsaScore = countMatches(q, [
    /\b(dsa|leetcode|codeforces|competitive|coding round|oa|algorithm|data structure|dynamic programming|graph|tree)\b/i,
  ]);
  if (dsaScore > 0) {
    candidates.push({
      id: "dsa_prep",
      score: dsaScore + 2,
      build: () => ({
        answer: `**High-ROI DSA & Interview Blueprint:**\n\n• **Time Split:** Use a **60/40 rule**—60% problem-solving patterns + 40% building/shipping real projects (flip to 70% DSA 6 weeks before campus placements).\n• **Top 8 Patterns (Cover 80% of OAs):** Arrays/Hashing, Two Pointers, Sliding Window, Binary Search, Stacks/Queues, Trees (BFS/DFS), Graphs (Topo/Dijkstra), and 1D/2D DP.\n• **Quality > Count:** **60 deeply understood medium problems** with crisp time/space explanations beat 400 memorized solutions.`,
        followUpQuestions: [
          "Give me a 2-hour daily DSA + project schedule",
          "What system design topics do freshers get asked?",
          "How do startups test coding differently from MNCs?",
        ],
      }),
    });
  }

  // 6. System Design / Scalability / Redis / Caching
  const sysDesignScore = countMatches(q, [
    /\b(system design|hld|lld|scalability|redis|cache|caching|queue|kafka|microservice|load balancer|rate limit)\b/i,
  ]);
  if (sysDesignScore > 0) {
    candidates.push({
      id: "system_design",
      score: sysDesignScore + 2,
      build: () => ({
        answer: `**Practical System Design Checklist:**\n\n• **Read Scaling:** Add **PostgreSQL composite/GIN indexes** first, then layer **Redis cache-aside** with TTLs for hot endpoints.\n• **Write & Async Scaling:** Offload slow tasks (emails, LLM calls, PDFs) to **idempotent queue workers** with exponential backoff.\n• **Reliability:** Enforce **token-bucket rate limiting**, connection pooling, structured telemetry, and graceful degradation.`,
        followUpQuestions: [
          "When should I use Redis vs PostgreSQL?",
          "How do I practice system design as a student?",
          "Explain database indexing in simple terms",
        ],
      }),
    });
  }

  // 7. Database / PostgreSQL / SQL / Prisma
  const dbScore = countMatches(q, [
    /\b(postgres|postgresql|sql|mysql|mongodb|nosql|prisma|database|schema|migration|index)\b/i,
  ]);
  if (dbScore > 0) {
    candidates.push({
      id: "database",
      score: dbScore + 1,
      build: () => ({
        answer: `**Database & PostgreSQL Mastery:**\n\n• **Relational Modeling:** Enforce foreign-key constraints (\`ON DELETE CASCADE\`), native enums, and \`CHECK\` constraints at the DB layer—never rely solely on frontend validation.\n• **Performance:** Learn \`EXPLAIN ANALYZE\` to spot sequential scans, use **B-Tree** for range/equality lookups, and **GIN** for \`JSONB\` or array containment queries.\n• **Hybrid Power:** PostgreSQL \`JSONB\` + \`pgvector\` gives you relational integrity plus document & AI vector search in one engine.`,
        followUpQuestions: [
          "SQL vs NoSQL — which should I pick for projects?",
          "How does Prisma ensure type safety with JSONB?",
          "What are the most common SQL interview questions?",
        ],
      }),
    });
  }

  // 8. DevOps / Docker / Cloud / CI-CD
  const devopsScore = countMatches(q, [
    /\b(docker|kubernetes|k8s|aws|gcp|azure|cloud|devops|ci\/cd|github actions|deploy|deployment|container)\b/i,
  ]);
  if (devopsScore > 0) {
    candidates.push({
      id: "devops",
      score: devopsScore + 1,
      build: () => ({
        answer: `**Cloud, Docker & DevOps Essentials for Developers:**\n\n• **Start Here:** Write **multi-stage Dockerfiles** to keep production images small, and orchestrate local Postgres + Redis + App with **Docker Compose**.\n• **CI/CD:** Set up a **GitHub Actions** pipeline that automatically runs \`tsc --noEmit\`, unit tests, and linting on every PR.\n• **Observability:** Add \`/health\` endpoints, structured JSON logs, and latency tracking before deploying to Railway, Render, Fly.io, or AWS ECS.`,
        followUpQuestions: [
          "How do I dockerize a Node + React + Postgres app?",
          "Is Kubernetes required for entry-level roles?",
          "What CI checks impress engineering managers?",
        ],
      }),
    });
  }

  // 9. CGPA / College / Semester / Academics
  const cgpaScore = countMatches(q, [
    /\b(cgpa|gpa|grade|grades|marks|percentage|semester|sem|college|degree|backlog|tier)\b/i,
  ]);
  if (cgpaScore > 0) {
    const cgpa = ws?.manualProfile.academics.CGPA ?? 8.5;
    candidates.push({
      id: "academics",
      score: cgpaScore + 2,
      build: () => ({
        answer: `**CGPA & College Strategy (Reference: ${cgpa}/10):**\n\n• **Cutoffs Reality:** Most MNC campus drives require **7.0–7.5+** (occasionally **8.0+**). Above **8.2**, spending extra energy chasing 9.5 gives diminishing returns compared to shipping projects.\n• **Startups & Off-Campus:** Tier-1/YC startups care **90% about proof-of-work** (GitHub repos, live demos, clean architecture) and **10% about CGPA**.\n• **Semester Playbook:** Target **1 strong internship** by Sem 6 and keep 2–3 deployed projects pinned on GitHub.`,
        followUpQuestions: [
          "How do I compensate if my CGPA is below 7.5?",
          "How should I optimize my GitHub & resume?",
          "What internships am I ready for right now?",
        ],
      }),
    });
  }

  // 10. Resume / GitHub Portfolio
  const resumeScore = countMatches(q, [
    /\b(resume|cv|portfolio|recruiter|shortlist|ats|pinned|readme|bullet)\b/i,
    /\bgithub\b.*\b(profile|repo|improve|optimize|impress)\b/i,
  ]);
  if (resumeScore > 0) {
    candidates.push({
      id: "resume_portfolio",
      score: resumeScore + 2,
      build: () => ({
        answer: `**Recruiter-Ready Resume & GitHub Formula:**\n\n• **XYZ Bullet Rule:** Write *"Accomplished [X] as measured by [Y] by doing [Z]"* — e.g. *"Cut API p95 latency by 42% using PostgreSQL GIN indexes and Redis caching."*\n• **Pin 3 Flagship Repos:** Skip generic to-do clones. Include an **architecture diagram, setup steps, live link, and automated tests** in each README.\n• **Consistency Signal:** Small, steady weekly commits look far stronger than a sudden burst right before interviews.`,
        followUpQuestions: [
          "Give me 3 strong resume bullets for an AI Full-Stack project",
          "What makes a GitHub README stand out?",
          "Which roadmap node improves my portfolio fastest?",
        ],
      }),
    });
  }

  // 11. Jobs / Internships / Salary / Readiness / Companies
  const jobsScore = countMatches(q, [
    /\b(job|jobs|intern|internship|salary|package|ctc|lpa|company|companies|startup|mnc|faang|hire|hiring|ready|readiness)\b/i,
  ]);
  if (jobsScore > 0) {
    const topJob = ws?.jobs[0];
    candidates.push({
      id: "jobs_readiness",
      score: jobsScore + 1,
      build: () => ({
        answer: ws
          ? `**Job Readiness & Role Match (${ws.overallReadiness}% Overall):**\n\n• **Top Ready-Now Match:** **${topJob?.role_title ?? ws.targetRole}** (${topJob?.readiness_score ?? ws.overallReadiness}% match · ${topJob?.compensation_band ?? "Competitive"}).\n• **Your Verified Strengths:** ${(topJob?.matched_skills ?? ws.verifiedStack).slice(0, 5).join(", ")}.\n• **Next Score Booster:** Complete **${ws.skillGaps[0]?.recommended_node_title ?? "your next pending node"}** and apply via warm referrals + tailored cold emails with a 60-second Loom demo.`
          : `**Landing Internships & First Tech Roles:**\n\n• **Ready-Now Strategy:** Apply simultaneously to **Product Startups** (via LinkedIn/Wellfound + 60s demo video) and **Campus/MNC Drives** (via DSA + CS fundamentals).\n• **Compensation Levers:** Full-stack + AI integration + SQL/Docker skills typically command **30–50% higher offers** than basic frontend-only profiles.\n• **Next Step:** Complete onboarding so I can calculate your exact **Readiness Score %** per role!`,
        followUpQuestions: [
          "How do I write a cold email/DM to startup founders?",
          "What is my highest-leverage skill gap right now?",
          "Startup vs MNC — which is better for freshers?",
        ],
      }),
    });
  }

  // 12. Study Plan / Sprint / Time Management
  const sprintScore = countMatches(q, [
    /\b(sprint|schedule|routine|study plan|time|today|weekly|daily|hours|2-hour|roadmap order)\b/i,
  ]);
  if (sprintScore > 0) {
    const activeNode =
      ws?.nodes.find((n) => n.status === "in_progress") ??
      ws?.nodes.find((n) => n.status === "pending");
    candidates.push({
      id: "study_sprint",
      score: sprintScore + 2,
      build: () => ({
        answer: activeNode
          ? `**2-Hour Focus Sprint for "${activeNode.title}" (~${activeNode.estimatedHours}h total):**\n\n• **00–40 min (Theory):** Read **${activeNode.resources[0] ?? "core docs"}** and list 3 key trade-offs.\n• **40–100 min (Build):** Implement **${activeNode.practiceTasks[0] ?? activeNode.deliverable}**.\n• **100–120 min (Verify):** Write 2 tests, push a clean commit, and update node status on your canvas!`
          : `**Daily 2-Hour High-Growth Engineering Sprint:**\n\n• **00–45 min:** Solve 2 DSA pattern problems (explain complexity aloud).\n• **45–105 min:** Build one concrete feature/module on your flagship project.\n• **105–120 min:** Write unit tests + update your GitHub README/notes.`,
        followUpQuestions: [
          "How many hours a week is ideal alongside college?",
          "How do I avoid tutorial hell?",
          "What should I build next on my roadmap?",
        ],
      }),
    });
  }

  // 13. Skill Gap / Radar Analysis
  const gapScore = countMatches(q, [
    /\b(gap|gaps|missing|weak|weakest|radar|improve|leverage|priority)\b/i,
  ]);
  if (gapScore > 0) {
    const topGap = ws?.skillGaps[0];
    candidates.push({
      id: "skill_gap",
      score: gapScore + 2,
      build: () => ({
        answer:
          ws && topGap
            ? `**Top Skill-Gap Diagnosis for ${ws.targetRole}:**\n\n• **#1 Priority (${topGap.priority.toUpperCase()}):** **${topGap.skill}**\n• **Why it matters:** ${topGap.gap_reason}\n• **Actionable Fix:** Open the **${topGap.recommended_node_title}** node on your React Flow canvas, complete its deliverable (**+${ws.nodes.find((n) => n.title === topGap.recommended_node_title)?.xpReward ?? 350} XP**), and watch your Skill Radar close the target delta!`
            : `**Closing Your Highest-Leverage Skill Gaps:**\n\n• Most engineering candidates stall because they learn syntax instead of **production fundamentals** (database indexing, async error handling, caching, testing, and deployment).\n• Complete the onboarding scan to see your exact **Radar Delta** comparing your current skills vs. your target role!`,
        followUpQuestions: [
          "Give me a 2-hour sprint to close this gap",
          "Which roles am I ready for right now?",
          "How do I explain gaps honestly in an interview?",
        ],
      }),
    });
  }

  // 14. Explicit Node Focus (only when user explicitly asks about the selected node or says "this skill/node")
  const nodeRefScore = node
    ? countMatches(q, [
        /\b(this node|this skill|selected node|this topic)\b/i,
        new RegExp(
          node.title
            .split(/\s+/)
            .filter((w) => w.length > 3)
            .slice(0, 2)
            .join("|") || "___nomatch___",
          "i"
        ),
      ])
    : 0;
  if (node && nodeRefScore > 0) {
    candidates.push({
      id: `node_${node.id}`,
      score: nodeRefScore + 3,
      build: () => ({
        answer: `**Deep-Dive on "${node.title}" (${node.difficulty} · ${node.estimatedHours}h · +${node.xpReward} XP):**\n\n• **Why this matters:** ${node.description}\n• **Target Deliverable:** ${node.deliverable}\n• **Sub-skills to master:** ${node.subSkills.join(" · ")}\n• **Execution Tip:** Complete the first practice task and flip status to **Completed** in the right drawer to boost your **${ws?.targetRole ?? "target"}** readiness!`,
        followUpQuestions: [
          `Ask me a tough interview question on ${node.subSkills[0] ?? node.title}`,
          "Give me a 2-hour sprint for this node",
          "What comes right after this node?",
        ],
      }),
    });
  }

  // Sort candidates by highest intent score and pick the first non-repeated answer
  candidates.sort((a, b) => b.score - a.score);
  for (const candidate of candidates) {
    const result = candidate.build();
    if (!previousAssistantAnswers.has(result.answer.trim())) {
      return result;
    }
  }

  // 15. Dynamic Topic-Aware Fallback (extracts the actual subject from the user's question)
  const subject = extractMainSubject(raw);
  const roleLabel = ws?.targetRole ?? "Software & AI Engineering";

  const dynamicAnswer = `**Roadmap & Strategy for "${subject}"** (aligned with **${roleLabel}**):\n\n• **1. Core Mental Model:** Master the foundational primitives of **${subject}** first—understand *when* to use it and its trade-offs vs. alternatives.\n• **2. Hands-On Proof:** Spend 4–6 hours building a small, tested module using **${subject}** rather than only watching tutorials.\n• **3. Interview Framing:** Prepare a 60-second explanation covering **why you chose ${subject}**, one bottleneck you hit, and how you measured/verified the result.`;

  return {
    answer: previousAssistantAnswers.has(dynamicAnswer)
      ? `Here is a focused next step on **${subject}**: pick one real problem in your current project, apply **${subject}** cleanly with 2–3 automated tests, and push it to GitHub with benchmarks in the README.`
      : dynamicAnswer,
    followUpQuestions: [
      `What projects best showcase ${subject}?`,
      `What interview questions come up for ${subject}?`,
      "Compare my current skills vs target role",
    ],
  };
}
