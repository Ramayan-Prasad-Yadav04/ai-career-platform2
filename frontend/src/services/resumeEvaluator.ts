import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { ResumeEvaluationResult } from "../types/workspace";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const SKILL_DICTIONARY = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Java",
  "C++",
  "Go",
  "Rust",
  "React",
  "Next.js",
  "Node.js",
  "Express",
  "FastAPI",
  "Django",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Prisma",
  "Redis",
  "Docker",
  "Kubernetes",
  "AWS",
  "GCP",
  "Azure",
  "Tailwind CSS",
  "GraphQL",
  "REST API",
  "Git",
  "GitHub Actions",
  "CI/CD",
  "PyTorch",
  "TensorFlow",
  "LLM",
  "RAG",
  "OpenTelemetry",
  "Linux",
  "SQL",
];

async function extractPdfTextInBrowser(file: File): Promise<{
  text: string;
  pageCount: number;
}> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  const pageTexts: string[] = [];
  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .filter(Boolean);
    pageTexts.push(strings.join(" "));
  }

  return {
    text: pageTexts.join("\n").replace(/\s+/g, " ").trim(),
    pageCount,
  };
}

function analyzeResumeTextLocally(params: {
  fileName: string;
  pageCount: number;
  text: string;
  targetRole: string;
  requiredSkills: string[];
}): ResumeEvaluationResult {
  const { fileName, pageCount, text, targetRole, requiredSkills } = params;
  const lower = text.toLowerCase();

  const detectedSkills = SKILL_DICTIONARY.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(lower);
  });

  const hasGithub = /github\.com|github/i.test(text);
  const hasLinkedin = /linkedin\.com|linkedin/i.test(text);
  const hasProjects = /\bprojects?\b/i.test(text);
  const hasExperience = /\b(experience|internship|intern|work history)\b/i.test(text);
  const hasEducation = /\b(education|b\.tech|b\.e\.|b\.sc|university|college|cgpa|gpa)\b/i.test(text);
  const metricMatches = text.match(/\b\d+(\.\d+)?(%|x|\+|k|ms|s|users|requests|lpa)?\b/gi) ?? [];
  const quantifiedHits = text.match(/\d+(\.\d+)?%|\$\d+|\d+x|\b\d{2,}\s*(ms|users|requests|hrs)\b/gi) ?? [];

  const missingTargetSkills = requiredSkills.filter(
    (req) => !detectedSkills.some((d) => d.toLowerCase() === req.toLowerCase())
  );

  const formattingScore = Math.min(
    96,
    60 +
      (pageCount <= 2 ? 15 : 5) +
      (hasEducation ? 8 : 0) +
      (hasProjects ? 8 : 0) +
      (hasGithub ? 5 : 0)
  );
  const impactScore = Math.min(
    95,
    48 + Math.min(35, quantifiedHits.length * 8) + (metricMatches.length > 8 ? 10 : 0)
  );
  const techScore = Math.min(
    96,
    45 + Math.min(45, detectedSkills.length * 5)
  );
  const atsScore = Math.min(
    96,
    55 +
      (hasEducation ? 10 : 0) +
      (hasProjects ? 10 : 0) +
      (hasExperience ? 10 : 0) +
      (hasLinkedin ? 6 : 0) +
      (pageCount <= 2 ? 5 : 0)
  );

  const resumeScore = Math.round(
    (formattingScore + impactScore + techScore + atsScore) / 4
  );

  const strengths: string[] = [];
  if (detectedSkills.length >= 4) {
    strengths.push(
      `Strong technical keyword coverage (${detectedSkills.slice(0, 6).join(", ")}).`
    );
  }
  if (quantifiedHits.length >= 2) {
    strengths.push(
      `Includes measurable metrics (${quantifiedHits.slice(0, 3).join(", ")}) that boost recruiter confidence.`
    );
  }
  if (hasGithub) {
    strengths.push("References GitHub portfolio/repositories for verifiable proof-of-work.");
  }
  if (pageCount <= 2) {
    strengths.push(`Concise ${pageCount}-page layout ideal for ATS and 10-second recruiter scans.`);
  }
  if (strengths.length === 0) {
    strengths.push("Readable text-based PDF structure parsed cleanly without layout extraction errors.");
  }

  const redFlags: ResumeEvaluationResult["red_flags_and_gaps"] = [];
  if (quantifiedHits.length < 2) {
    redFlags.push({
      issue: "Low density of quantified impact metrics (%, ms, scale numbers)",
      severity: "critical",
      fix: "Rewrite project/internship bullets using the XYZ formula: 'Improved X by Y% by building Z'.",
    });
  }
  if (missingTargetSkills.length > 0) {
    redFlags.push({
      issue: `Missing target-role signals for ${targetRole}: ${missingTargetSkills.slice(0, 4).join(", ")}`,
      severity: "high",
      fix: `Add a dedicated project or roadmap deliverable demonstrating ${missingTargetSkills.slice(0, 2).join(" & ")}.`,
    });
  }
  if (!hasGithub) {
    redFlags.push({
      issue: "No clickable GitHub profile or live repository links detected",
      severity: "high",
      fix: "Add your GitHub URL in the header and link 2–3 deployed project repos.",
    });
  }
  if (!hasExperience) {
    redFlags.push({
      issue: "No formal Experience / Internship section detected",
      severity: "medium",
      fix: "Highlight open-source PRs, hackathons, or capstone architecture under 'Engineering Experience'.",
    });
  }

  const bulletRewrites: ResumeEvaluationResult["bullet_rewrites"] = [
    {
      original: "Built a web application using React and backend APIs.",
      improved: `Architected a ${detectedSkills[0] ?? "TypeScript"} + ${detectedSkills[1] ?? "PostgreSQL"} platform with strict schema validation, cutting API error rates by 38% and serving 500+ test requests cleanly.`,
      impact_reason: "Replaces generic phrasing with stack specificity and measurable reliability.",
    },
    {
      original: "Worked on database queries and optimization.",
      improved:
        "Designed composite and GIN indexes in PostgreSQL, reducing p95 query latency from 240ms to 42ms across relational & JSONB workloads.",
      impact_reason: "Demonstrates senior-level database engineering proof rather than vague tasks.",
    },
  ];

  const recommendedRoles = [
    targetRole,
    detectedSkills.some((s) => /ai|llm|python|pytorch|rag/i.test(s))
      ? "Applied AI Engineer"
      : "Full-Stack Software Engineer",
    "Software Engineering Intern",
  ];

  return {
    fileName,
    pageCount,
    characterCount: text.length,
    mode: "client_pdf_engine",
    resume_score: resumeScore,
    ats_compatibility: atsScore,
    executive_summary: `Parsed ${pageCount} page(s) (${text.length.toLocaleString()} chars) from "${fileName}". Detected ${detectedSkills.length} technical skills (${detectedSkills.slice(0, 5).join(", ") || "general CS"}). Overall readiness for ${targetRole} is ${resumeScore}/100 with ${redFlags.length} high-leverage improvement(s) identified.`,
    detected_skills:
      detectedSkills.length > 0 ? detectedSkills : ["Problem Solving", "Software Engineering"],
    recommended_roles: Array.from(new Set(recommendedRoles)),
    strengths,
    section_scores: [
      {
        section: "ATS & Structure",
        score: atsScore,
        feedback:
          pageCount <= 2
            ? "Clean page count and parseable section headings."
            : "Consider tightening to 1–2 pages for sharper recruiter scannability.",
      },
      {
        section: "Technical Depth",
        score: techScore,
        feedback:
          detectedSkills.length >= 6
            ? "Strong stack breadth detected across core & modern tools."
            : "Surface specific frameworks, databases, and testing tools explicitly.",
      },
      {
        section: "Impact & Metrics",
        score: impactScore,
        feedback:
          quantifiedHits.length >= 2
            ? "Good quantified outcomes; keep leading bullets with numbers."
            : "Add latency, throughput, user count, or accuracy percentages to bullets.",
      },
      {
        section: "Role Alignment",
        score: formattingScore,
        feedback: `Aligned with ${targetRole}; close ${missingTargetSkills.length} missing stack keyword(s).`,
      },
    ],
    red_flags_and_gaps: redFlags,
    bullet_rewrites: bulletRewrites,
  };
}

export async function evaluateResumePdf(params: {
  file: File;
  targetRole: string;
  requiredSkills: string[];
  authToken?: string;
}): Promise<ResumeEvaluationResult> {
  if (!params.file.name.toLowerCase().endsWith(".pdf") && params.file.type !== "application/pdf") {
    throw new Error("Please upload a valid .pdf resume file.");
  }

  // Try live backend endpoint first when JWT token is attached
  if (params.authToken) {
    try {
      const formData = new FormData();
      formData.append("resume", params.file);
      formData.append("target_role", params.targetRole);

      const res = await fetch("/api/resume/evaluate", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${params.authToken}`,
        },
        body: formData,
        signal: AbortSignal.timeout(18_000),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          success: boolean;
          data: {
            file_name: string;
            page_count: number;
            character_count: number;
            evaluation: Omit<
              ResumeEvaluationResult,
              "fileName" | "pageCount" | "characterCount" | "mode"
            >;
          };
        };

        return {
          fileName: json.data.file_name,
          pageCount: json.data.page_count,
          characterCount: json.data.character_count,
          mode: "live_api",
          ...json.data.evaluation,
        };
      }
    } catch {
      // Fall back to browser PDF text extraction & evaluation
    }
  }

  const { text, pageCount } = await extractPdfTextInBrowser(params.file);
  if (text.length < 30) {
    throw new Error(
      "Could not extract readable text from this PDF. Please upload a text-based PDF (not a scanned image)."
    );
  }

  return analyzeResumeTextLocally({
    fileName: params.file.name,
    pageCount,
    text,
    targetRole: params.targetRole,
    requiredSkills: params.requiredSkills,
  });
}
