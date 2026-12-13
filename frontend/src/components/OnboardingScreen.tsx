import React, { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Flame,
  GitBranch,
  Github,
  GraduationCap,
  KeyRound,
  Layers,
  Plus,
  Radar,
  Rocket,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  X,
} from "lucide-react";
import type { ManualProfile } from "../types/workspace";
import { FloatingQaBot } from "./FloatingQaBot";

interface OnboardingScreenProps {
  onBackToLanding: () => void;
  onComplete: (params: {
    use_github: boolean;
    github_username?: string;
    profile?: ManualProfile;
    token?: string;
  }) => Promise<void>;
}

const PRESET_INTERESTS = [
  "AI & LLM Agents",
  "Distributed Systems",
  "Full-Stack TypeScript",
  "Cloud & DevOps",
  "Backend Architecture",
  "React & Design Systems",
  "Data Engineering",
  "System Security",
];

const DEGREES = ["B.Tech", "B.E.", "B.Sc", "M.Tech", "MCA", "BS CS"];
const STREAMS = [
  "Computer Science",
  "AI & Data Science",
  "Information Technology",
  "Software Engineering",
  "Electronics & Comm.",
];

const CAREER_TRACK_PREVIEWS = [
  {
    title: "AI Full-Stack Engineer",
    badge: "High Demand",
    card: "bento-ivory",
    pill: "bg-[#D95D39] text-[#FAF7F2]",
    skills: ["TypeScript", "Next/React", "PostgreSQL", "LLM Agents"],
    timeline: "8–10 weeks · 105 hrs",
    avgBand: "$95k–$140k / ₹14–26 LPA",
  },
  {
    title: "Backend Platform Architect",
    badge: "Scale Focus",
    card: "bento-black",
    pill: "bg-[#FAF7F2] text-[#111111]",
    skills: ["Node/Go", "PostgreSQL", "Redis", "Docker & CI"],
    timeline: "9–12 weeks · 115 hrs",
    avgBand: "$105k–$150k / ₹16–28 LPA",
  },
  {
    title: "Applied ML & Data Engineer",
    badge: "AI Core",
    card: "bento-ivory-terracotta",
    pill: "bg-[#111111] text-[#FAF7F2]",
    skills: ["Python", "RAG Pipelines", "Vector DBs", "PyTorch"],
    timeline: "10–12 weeks · 120 hrs",
    avgBand: "$110k–$155k / ₹18–30 LPA",
  },
  {
    title: "Product Software Intern",
    badge: "Fast Track",
    card: "bento-terracotta",
    pill: "bg-[#111111] text-[#FAF7F2]",
    skills: ["React", "REST APIs", "SQL", "DSA Patterns"],
    timeline: "4–6 weeks · 60 hrs",
    avgBand: "$35–$55/hr / ₹60k–₹1.2L/mo",
  },
];

const WORKSPACE_UNLOCKS = [
  {
    icon: Layers,
    title: "Interactive React Flow Roadmap",
    desc: "Color-coded Amber, Terracotta & Emerald skill nodes with curated docs, video links, and deliverable checklists.",
    card: "bento-ivory",
    iconBox: "bg-[#111111] text-[#D95D39]",
  },
  {
    icon: Radar,
    title: "Skill Radar Gap Telemetry",
    desc: "Live Recharts comparison pitting your current engineering stack against target role expectations.",
    card: "bento-ivory-terracotta",
    iconBox: "bg-[#D95D39] text-[#FAF7F2]",
  },
  {
    icon: Briefcase,
    title: "Job Matcher & Readiness %",
    desc: "Instant Ready-Now vs. Stretch role matching with compensation bands and missing-skill callouts.",
    card: "bento-ivory",
    iconBox: "bg-[#111111] text-[#FAF7F2]",
  },
  {
    icon: Bot,
    title: "Context-Aware AI Q&A Mentor",
    desc: "Ask tailored questions about any roadmap node, DSA vs. Dev balance, resumes, or technical interviews.",
    card: "bento-black",
    iconBox: "bg-[#D95D39] text-[#FAF7F2]",
  },
];

const SCAN_STAGES_GITHUB = [
  "Resolving GitHub profile & public repository tree",
  "Auditing commit cadence & 90-day velocity",
  "Verifying language bytes & dependency stack",
  "Synthesizing dependency-ordered React Flow roadmap",
];

const SCAN_STAGES_MANUAL = [
  "Validating academic baseline & semester workload",
  "Mapping interest vectors against industry role graphs",
  "Computing initial skill-gap delta & hour budgets",
  "Synthesizing dependency-ordered React Flow roadmap",
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onBackToLanding,
  onComplete,
}) => {
  const [flow, setFlow] = useState<"github" | "manual">("github");
  const [githubUsername, setGithubUsername] = useState("torvalds");
  const [jwtToken, setJwtToken] = useState("");
  const [showAuthInput, setShowAuthInput] = useState(false);

  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [interests, setInterests] = useState<string[]>([
    "AI & LLM Agents",
    "Full-Stack TypeScript",
  ]);
  const [customInterest, setCustomInterest] = useState("");
  const [degree, setDegree] = useState("B.Tech");
  const [stream, setStream] = useState("Computer Science");
  const [sem, setSem] = useState(6);
  const [cgpa, setCgpa] = useState(8.6);

  const [isScanning, setIsScanning] = useState(false);
  const [scanStageIdx, setScanStageIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isScanning) {
      setScanStageIdx(0);
      return;
    }
    const timer = window.setInterval(() => {
      setScanStageIdx((prev) => (prev < 3 ? prev + 1 : prev));
    }, 450);
    return () => window.clearInterval(timer);
  }, [isScanning]);

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const addCustomInterest = () => {
    const trimmed = customInterest.trim();
    if (!trimmed) return;
    if (!interests.includes(trimmed)) {
      setInterests((prev) => [...prev, trimmed]);
    }
    setCustomInterest("");
  };

  const handleSubmit = async () => {
    setErrorMsg(null);

    if (flow === "github" && !githubUsername.trim()) {
      setErrorMsg("Enter a valid GitHub handle to scan.");
      return;
    }
    if (flow === "manual" && interests.length === 0) {
      setErrorMsg("Select at least one domain interest.");
      setWizardStep(1);
      return;
    }

    setIsScanning(true);
    try {
      await Promise.all([
        onComplete(
          flow === "github"
            ? {
                use_github: true,
                github_username: githubUsername.trim(),
                token: jwtToken.trim() || undefined,
              }
            : {
                use_github: false,
                profile: {
                  interests,
                  academics: {
                    degree,
                    stream,
                    sem,
                    CGPA: Number(cgpa.toFixed(2)),
                  },
                },
                token: jwtToken.trim() || undefined,
              }
        ),
        new Promise((resolve) => setTimeout(resolve, 1750)),
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Initialization failed."
      );
      setIsScanning(false);
    }
  };

  const stages = flow === "github" ? SCAN_STAGES_GITHUB : SCAN_STAGES_MANUAL;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#EFE9DF] px-4 py-8 pb-24 text-[#111111] sm:px-8 lg:px-12">
      {/* Subtle Soft Sand Architectural Dot Grid */}
      <div
        className="pointer-events-none fixed inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(rgba(17,17,17,0.16) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />
      <div className="pointer-events-none fixed -top-36 right-1/5 h-[420px] w-[420px] rounded-full bg-[#D95D39]/14 blur-[140px]" />

      <div className="relative mx-auto max-w-6xl animate-fade-up">
        {/* Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#111111] text-[#D95D39] shadow-[3px_3px_0px_#D95D39]">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#111111]">
                  CareerPath <span className="text-[#D95D39]">AI</span>
                </h1>
                <span className="rounded-full border border-[#111111] bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAF7F2]">
                  Step 2 · Calibration
                </span>
                <span className="rounded-full border border-[#111111] bg-[#D95D39] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FAF7F2]">
                  Live AI Engine
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#4A453E]">
                <strong className="font-bold text-[#111111]">
                  Autonomous GitHub stack auditing
                </strong>
                ,{" "}
                <strong className="font-bold text-[#C85A32]">
                  3-step academic profiling
                </strong>
                , &amp; real-time{" "}
                <strong className="font-bold text-[#111111]">
                  job readiness mapping
                </strong>
                .
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToLanding}
              className="flex items-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#FAF7F2] px-3.5 py-2 font-mono text-xs font-bold text-[#111111] shadow-[3px_3px_0px_#111111] transition hover:-translate-y-0.5 hover:bg-[#111111] hover:text-[#FAF7F2]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Back to Home
            </button>
            <button
              type="button"
              onClick={() => setShowAuthInput((v) => !v)}
              className="flex items-center gap-2 rounded-xl border-2 border-[#111111] bg-[#D95D39] px-3.5 py-2 font-mono text-xs font-bold text-[#FAF7F2] shadow-[3px_3px_0px_#111111] transition hover:-translate-y-0.5"
            >
              <KeyRound className="h-3.5 w-3.5" />
              {jwtToken ? "JWT Attached" : "API Token (Optional)"}
            </button>
          </div>
        </header>

        {showAuthInput && (
          <div className="bento-ivory mb-6 flex flex-col gap-2 rounded-2xl p-4 sm:flex-row sm:items-center">
            <label className="font-mono text-xs font-bold text-[#C85A32] sm:w-44">
              BEARER JWT TOKEN
            </label>
            <input
              type="password"
              value={jwtToken}
              onChange={(e) => setJwtToken(e.target.value)}
              placeholder="Optional: paste backend JWT to persist to Postgres & run live LLM calls"
              className="flex-1 rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-3.5 py-2 font-mono text-xs text-[#111111] placeholder:text-[#6B645B] focus:border-[#D95D39] focus:outline-none"
            />
          </div>
        )}

        {/* Editorial Warm Ivory Hero Calibration Banner */}
        <section className="bento-ivory-terracotta mb-6 overflow-hidden rounded-3xl p-5 sm:p-6">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#EFE9DF] px-3.5 py-1 font-mono text-[11px] font-bold text-[#111111]">
                <Trophy className="h-3.5 w-3.5 text-[#D95D39]" />
                PERSONALIZED CAREER BLUEPRINT GENERATOR
              </div>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
                Choose how we map your{" "}
                <span className="text-[#D95D39]">
                  Skills, Gaps &amp; Job Readiness
                </span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#453F37]">
                <strong className="font-bold text-[#111111]">
                  Have active public code?
                </strong>{" "}
                Connect your GitHub handle for an{" "}
                <strong className="font-bold text-[#C85A32]">
                  AI-verified language &amp; commit audit
                </strong>
                .{" "}
                <strong className="font-bold text-[#111111]">
                  Starting fresh or keeping repos private?
                </strong>{" "}
                Use our{" "}
                <strong className="font-bold text-[#111111]">
                  3-Step Custom Profile Wizard
                </strong>{" "}
                calibrated to your degree, stream, semester, and CGPA.
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#111111] bg-[#EFE9DF] px-3 py-1.5 text-xs font-bold text-[#111111]">
                  <GitBranch className="h-3.5 w-3.5 text-[#D95D39]" />
                  8+ Interactive Skill Nodes
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#111111] bg-[#D95D39] px-3 py-1.5 text-xs font-bold text-[#FAF7F2]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Curated Docs &amp; Videos
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#111111] bg-[#111111] px-3 py-1.5 text-xs font-bold text-[#FAF7F2]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#D95D39]" />
                  Live Role Readiness Score
                </span>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] shadow-[4px_4px_0px_#111111]">
                <img
                  src="/images/landing-mentor-terracotta.jpg"
                  alt="Warm ivory and terracotta AI career mentor sculpture"
                  className="h-44 w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Dual-Flow Switcher */}
        <div className="mb-6 flex justify-center sm:justify-start">
          <div className="inline-flex rounded-2xl border-2 border-[#111111] bg-[#FAF7F2] p-1.5 shadow-[4px_4px_0px_#111111]">
            <button
              type="button"
              onClick={() => {
                setFlow("github");
                setErrorMsg(null);
              }}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                flow === "github"
                  ? "bg-[#111111] text-[#FAF7F2]"
                  : "text-[#4A453E] hover:text-[#D95D39]"
              }`}
            >
              <Github className="h-4 w-4 text-[#D95D39]" />
              Connect GitHub
            </button>
            <button
              type="button"
              onClick={() => {
                setFlow("manual");
                setErrorMsg(null);
              }}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                flow === "manual"
                  ? "bg-[#D95D39] text-[#FAF7F2]"
                  : "text-[#4A453E] hover:text-[#111111]"
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              Build Custom Profile
            </button>
          </div>
        </div>

        {/* Main Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Panel: Dual-Flow Input / 3-Step Wizard */}
          <section className="bento-ivory rounded-3xl p-6 sm:p-8 lg:col-span-7">
            {flow === "github" ? (
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#111111] px-3.5 py-1 font-mono text-[11px] font-bold text-[#FAF7F2]">
                    <GitBranch className="h-3.5 w-3.5 text-[#D95D39]" />
                    FLOW A // AUTONOMOUS REPO AUDIT
                  </div>
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#111111]">
                    Connect your{" "}
                    <span className="text-[#D95D39]">GitHub Footprint</span>
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#453F37]">
                    Our{" "}
                    <strong className="font-bold text-[#111111]">
                      function-calling AI agent
                    </strong>{" "}
                    inspects your repositories,{" "}
                    <strong className="font-bold text-[#C85A32]">
                      90-day commit cadence
                    </strong>
                    , and language distribution to synthesize your exact{" "}
                    <strong className="font-bold text-[#111111]">
                      career roadmap
                    </strong>
                    .
                  </p>

                  <div className="mt-6">
                    <label
                      htmlFor="github-handle"
                      className="mb-2 block font-mono text-xs font-bold uppercase tracking-wider text-[#111111]"
                    >
                      GitHub Username
                    </label>
                    <div className="relative flex items-center">
                      <span className="pointer-events-none absolute left-4 font-mono text-sm font-bold text-[#D95D39]">
                        github.com/
                      </span>
                      <input
                        id="github-handle"
                        type="text"
                        value={githubUsername}
                        onChange={(e) => setGithubUsername(e.target.value)}
                        placeholder="your-handle"
                        className="w-full rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] py-3.5 pl-[108px] pr-4 font-mono text-sm font-bold text-[#111111] placeholder:text-[#787066] focus:border-[#D95D39] focus:outline-none"
                      />
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#4A453E]">
                        Quick try:
                      </span>
                      {["torvalds", "gaearon", "shadcn", "sindresorhus"].map(
                        (preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setGithubUsername(preset)}
                            className="rounded-lg border border-[#111111] bg-[#EFE9DF] px-2.5 py-1 font-mono text-xs font-bold text-[#111111] transition hover:bg-[#D95D39] hover:text-[#FAF7F2]"
                          >
                            @{preset}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Bold Editorial Breakdown Cards */}
                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] p-3.5">
                      <div className="font-display text-xs font-extrabold text-[#111111]">
                        Language Stack
                      </div>
                      <div className="mt-1 text-[11px] font-medium text-[#4A453E]">
                        Byte-weighted repo &amp; topic audit
                      </div>
                    </div>
                    <div className="rounded-2xl border-2 border-[#111111] bg-[#D95D39] p-3.5 text-[#FAF7F2]">
                      <div className="font-display text-xs font-extrabold">
                        Commit Velocity
                      </div>
                      <div className="mt-1 text-[11px] font-medium text-[#FFF1E8]">
                        30d &amp; 90d consistency scoring
                      </div>
                    </div>
                    <div className="rounded-2xl border-2 border-[#111111] bg-[#111111] p-3.5 text-[#FAF7F2]">
                      <div className="font-display text-xs font-extrabold text-[#D95D39]">
                        Role Readiness
                      </div>
                      <div className="mt-1 text-[11px] font-medium text-[#DDD5C9]">
                        Matched internships &amp; target jobs
                      </div>
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div className="rounded-xl border-2 border-[#111111] bg-[#D95D39]/15 px-4 py-2.5 text-xs font-bold text-[#9A3412]">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="button"
                  disabled={isScanning}
                  onClick={() => void handleSubmit()}
                  className="group flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-[#111111] bg-[#D95D39] px-6 py-4 font-display text-sm font-extrabold text-[#FAF7F2] shadow-[5px_5px_0px_#111111] transition hover:-translate-y-0.5 hover:bg-[#111111] disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {isScanning
                    ? "Scanning GitHub Telemetry..."
                    : "Scan GitHub & Launch Workspace"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            ) : (
              /* 3-Step Interactive Custom Profile Wizard */
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#111111] bg-[#D95D39] px-3.5 py-1 font-mono text-[11px] font-bold text-[#FAF7F2]">
                      <Layers className="h-3.5 w-3.5" />
                      FLOW B // 3-STEP PROFILE WIZARD
                    </span>

                    <div className="flex items-center gap-1.5 font-mono text-xs font-bold">
                      {[1, 2, 3].map((step) => (
                        <button
                          key={step}
                          type="button"
                          onClick={() => setWizardStep(step as 1 | 2 | 3)}
                          className={`flex h-7 w-7 items-center justify-center rounded-lg border-2 border-[#111111] text-xs transition ${
                            wizardStep === step
                              ? "bg-[#111111] text-[#FAF7F2]"
                              : wizardStep > step
                                ? "bg-[#D95D39] text-[#FAF7F2]"
                                : "bg-[#EFE9DF] text-[#4A453E]"
                          }`}
                        >
                          0{step}
                        </button>
                      ))}
                    </div>
                  </div>

                  {wizardStep === 1 && (
                    <div>
                      <h2 className="font-display text-2xl font-extrabold text-[#111111]">
                        Step 1:{" "}
                        <span className="text-[#D95D39]">
                          Target Engineering Interests
                        </span>
                      </h2>
                      <p className="mt-1.5 text-sm text-[#453F37]">
                        Select the{" "}
                        <strong className="font-bold text-[#111111]">
                          core tech domains
                        </strong>{" "}
                        you want your roadmap weighted toward.
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {PRESET_INTERESTS.map((item) => {
                          const active = interests.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => toggleInterest(item)}
                              className={`rounded-xl border-2 border-[#111111] px-3.5 py-2 text-xs font-bold transition ${
                                active
                                  ? "bg-[#111111] text-[#FAF7F2] shadow-[3px_3px_0px_#D95D39]"
                                  : "bg-[#EFE9DF] text-[#111111] hover:bg-[#D95D39] hover:text-[#FAF7F2]"
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-4 flex gap-2">
                        <input
                          type="text"
                          value={customInterest}
                          onChange={(e) => setCustomInterest(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addCustomInterest();
                            }
                          }}
                          placeholder="Add custom interest (e.g. Rust, MLOps, Web3)..."
                          className="flex-1 rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-3.5 py-2.5 text-xs font-semibold text-[#111111] placeholder:text-[#787066] focus:border-[#D95D39] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={addCustomInterest}
                          className="inline-flex items-center gap-1 rounded-xl border-2 border-[#111111] bg-[#D95D39] px-3.5 py-2.5 text-xs font-bold text-[#FAF7F2] hover:bg-[#111111]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add
                        </button>
                      </div>

                      {interests.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {interests.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#111111] bg-[#FAF7F2] px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111]"
                            >
                              {tag}
                              <button
                                type="button"
                                aria-label={`Remove ${tag}`}
                                onClick={() => toggleInterest(tag)}
                                className="text-[#D95D39] hover:text-[#111111]"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {wizardStep === 2 && (
                    <div className="space-y-5">
                      <div>
                        <h2 className="font-display text-2xl font-extrabold text-[#111111]">
                          Step 2:{" "}
                          <span className="text-[#D95D39]">
                            Degree &amp; Academic Stream
                          </span>
                        </h2>
                        <p className="mt-1.5 text-sm text-[#453F37]">
                          Calibrates{" "}
                          <strong className="font-bold text-[#111111]">
                            CS fundamentals
                          </strong>{" "}
                          vs.{" "}
                          <strong className="font-bold text-[#C85A32]">
                            industry specialization
                          </strong>
                          .
                        </p>
                      </div>

                      <div>
                        <label className="mb-2 block font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                          Degree Program
                        </label>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                          {DEGREES.map((d) => (
                            <button
                              key={d}
                              type="button"
                              onClick={() => setDegree(d)}
                              className={`rounded-xl border-2 border-[#111111] py-2.5 font-mono text-xs font-bold transition ${
                                degree === d
                                  ? "bg-[#111111] text-[#FAF7F2] shadow-[3px_3px_0px_#D95D39]"
                                  : "bg-[#EFE9DF] text-[#111111] hover:bg-[#D95D39] hover:text-[#FAF7F2]"
                              }`}
                            >
                              {d}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                          Specialization Stream
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {STREAMS.map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setStream(s)}
                              className={`rounded-xl border-2 border-[#111111] px-3.5 py-2 text-xs font-bold transition ${
                                stream === s
                                  ? "bg-[#D95D39] text-[#FAF7F2]"
                                  : "bg-[#EFE9DF] text-[#111111] hover:bg-[#111111] hover:text-[#FAF7F2]"
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={stream}
                          onChange={(e) => setStream(e.target.value)}
                          placeholder="Or type custom stream"
                          className="mt-3 w-full rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-3.5 py-2.5 text-xs font-bold text-[#111111] focus:border-[#D95D39] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {wizardStep === 3 && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="font-display text-2xl font-extrabold text-[#111111]">
                          Step 3:{" "}
                          <span className="text-[#D95D39]">
                            Semester &amp; CGPA Calibration
                          </span>
                        </h2>
                        <p className="mt-1.5 text-sm text-[#453F37]">
                          Sets{" "}
                          <strong className="font-bold text-[#111111]">
                            weekly sprint hours
                          </strong>{" "}
                          and tunes{" "}
                          <strong className="font-bold text-[#C85A32]">
                            internship vs. full-time role matching
                          </strong>
                          .
                        </p>
                      </div>

                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <label className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                            Current Semester
                          </label>
                          <span className="font-mono text-sm font-extrabold text-[#D95D39]">
                            SEM {sem}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setSem(s)}
                              className={`rounded-xl border-2 border-[#111111] py-2.5 font-mono text-xs font-bold transition ${
                                sem === s
                                  ? "bg-[#111111] text-[#FAF7F2] shadow-[2px_2px_0px_#D95D39]"
                                  : "bg-[#EFE9DF] text-[#111111] hover:bg-[#D95D39] hover:text-[#FAF7F2]"
                              }`}
                            >
                              S{s}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 flex items-center justify-between">
                          <label
                            htmlFor="cgpa-range"
                            className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]"
                          >
                            Cumulative GPA (0 – 10 scale)
                          </label>
                          <span className="rounded-lg border-2 border-[#111111] bg-[#D95D39] px-3 py-0.5 font-mono text-sm font-extrabold text-[#FAF7F2]">
                            {cgpa.toFixed(2)}
                          </span>
                        </div>
                        <input
                          id="cgpa-range"
                          type="range"
                          min={0}
                          max={10}
                          step={0.1}
                          value={cgpa}
                          onChange={(e) => setCgpa(Number(e.target.value))}
                          className="h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-[#D8CFC0] accent-[#D95D39]"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {errorMsg && (
                  <div className="rounded-xl border-2 border-[#111111] bg-[#D95D39]/15 px-4 py-2.5 text-xs font-bold text-[#9A3412]">
                    {errorMsg}
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    disabled={wizardStep === 1}
                    onClick={() =>
                      setWizardStep((s) => (s > 1 ? ((s - 1) as 1 | 2) : s))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-4 py-3 text-xs font-bold text-[#111111] transition hover:bg-[#111111] hover:text-[#FAF7F2] disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </button>

                  {wizardStep < 3 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setWizardStep((s) => (s < 3 ? ((s + 1) as 2 | 3) : s))
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#111111] px-5 py-3 text-xs font-extrabold text-[#FAF7F2] shadow-[3px_3px_0px_#D95D39] transition hover:bg-[#D95D39]"
                    >
                      Continue
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isScanning}
                      onClick={() => void handleSubmit()}
                      className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#111111] bg-[#D95D39] px-6 py-3.5 font-display text-sm font-extrabold text-[#FAF7F2] shadow-[4px_4px_0px_#111111] transition hover:bg-[#111111] disabled:opacity-60"
                    >
                      <Sparkles className="h-4 w-4" />
                      {isScanning
                        ? "Synthesizing Roadmap..."
                        : "Generate AI Roadmap"}
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Right Panel: Animated Live Preview of Skill Scanning */}
          <aside className="bento-black relative overflow-hidden rounded-3xl p-6 lg:col-span-5">
            <div
              className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#D95D39]/25 via-[#D95D39]/10 to-transparent ${
                isScanning ? "scan-beam" : "opacity-50"
              }`}
            />

            <div className="relative flex h-full flex-col justify-between gap-5">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#FAF7F2]">
                    <Terminal className="h-4 w-4 text-[#D95D39]" />
                    LIVE SKILL SCANNER
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FAF7F2]/25 bg-[#1D1D1D] px-2.5 py-1 font-mono text-[10px] font-bold text-[#FAF7F2]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isScanning
                          ? "animate-ping bg-[#D95D39]"
                          : "bg-emerald-400"
                      }`}
                    />
                    {isScanning ? "SCANNING" : "ARMED"}
                  </span>
                </div>

                {/* Visual Scanner Preview Banner */}
                <div className="mb-4 overflow-hidden rounded-2xl border-2 border-[#FAF7F2]/20 bg-[#FAF7F2]">
                  <img
                    src="/images/landing-telemetry-terracotta.jpg"
                    alt="Isometric telemetry scan preview"
                    className="h-32 w-full object-cover"
                  />
                </div>

                {/* Live Telemetry Readout */}
                <div className="rounded-2xl border border-[#FAF7F2]/15 bg-[#1A1A1A] p-4 font-mono text-xs">
                  <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[#B8B0A4]">
                    <span>INPUT_STREAM</span>
                    <span className="text-[#D95D39]">
                      {flow === "github" ? "GITHUB_API" : "PROFILE_JSONB"}
                    </span>
                  </div>
                  {flow === "github" ? (
                    <pre className="overflow-x-auto text-[11px] leading-relaxed text-[#FAF7F2]">
{`{
  "mode": "dual_flow_github",
  "handle": "${githubUsername || "pending"}",
  "tools": [
    "get_github_repos",
    "get_github_commit_frequency",
    "verify_coding_stack"
  ]
}`}
                    </pre>
                  ) : (
                    <pre className="overflow-x-auto text-[11px] leading-relaxed text-[#FAF7F2]">
{`{
  "interests": ${JSON.stringify(interests.slice(0, 3))},
  "academics": {
    "degree": "${degree}",
    "stream": "${stream}",
    "sem": ${sem},
    "CGPA": ${cgpa.toFixed(1)}
  }
}`}
                    </pre>
                  )}
                </div>

                {/* Animated Pipeline Stages */}
                <div className="mt-5 space-y-2">
                  <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#D95D39]">
                    <Activity className="h-3.5 w-3.5" />
                    Agent Execution Pipeline
                  </div>
                  {stages.map((label, idx) => {
                    const done = isScanning && idx < scanStageIdx;
                    const active = isScanning && idx === scanStageIdx;
                    return (
                      <div
                        key={label}
                        className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
                          done
                            ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-100"
                            : active
                              ? "border-[#D95D39] bg-[#D95D39]/25 text-[#FAF7F2]"
                              : "border-[#FAF7F2]/12 bg-[#1A1A1A] text-[#D8D0C3]"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              active
                                ? "animate-pulse bg-[#D95D39]"
                                : "bg-[#FAF7F2]/40"
                            }`}
                          />
                        )}
                        <span className="leading-snug">{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Signal Bars Preview */}
              <div className="rounded-2xl border border-[#FAF7F2]/15 bg-[#1A1A1A] p-4">
                <div className="mb-3 flex items-center justify-between font-mono text-[11px] font-bold text-[#FAF7F2]">
                  <span>ESTIMATED TELEMETRY</span>
                  <span className="text-[#D95D39]">
                    {flow === "github"
                      ? `@${githubUsername || "user"}`
                      : `${degree} · S${sem}`}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-[#FAF7F2]/15 bg-[#FAF7F2] p-2.5 text-[#111111]">
                    <div className="text-[10px] font-bold text-[#4A453E]">
                      Confidence
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-extrabold">
                      {flow === "github" ? "92%" : "85%"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#D95D39] bg-[#D95D39] p-2.5 text-[#FAF7F2]">
                    <div className="text-[10px] font-bold text-[#FFF1E8]">
                      Skill Graph
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-extrabold">
                      8 Nodes
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#FAF7F2]/20 bg-[#111111] p-2.5 text-[#FAF7F2]">
                    <div className="text-[10px] font-bold text-[#B8B0A4]">
                      Sprint Load
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-extrabold text-[#D95D39]">
                      ~119 hrs
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Rich Content Section 1: What You Unlock Inside */}
        <section className="mt-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#D95D39]" />
              <h2 className="font-display text-lg font-extrabold text-[#111111]">
                What You Unlock Inside Your{" "}
                <span className="text-[#D95D39]">Workspace</span>
              </h2>
            </div>
            <span className="font-mono text-xs font-bold text-[#111111]">
              4 INTEGRATED AI MODULES
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WORKSPACE_UNLOCKS.map((mod) => (
              <div
                key={mod.title}
                className={`rounded-2xl p-4 transition hover:-translate-y-0.5 ${mod.card}`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${mod.iconBox}`}
                >
                  <mod.icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3 font-display text-sm font-extrabold">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed opacity-85">
                  {mod.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Rich Content Section 2: Featured Career Blueprints */}
        <section className="mt-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Rocket className="h-4 w-4 text-[#D95D39]" />
              <h2 className="font-display text-lg font-extrabold text-[#111111]">
                Popular{" "}
                <span className="text-[#D95D39]">Career Blueprints</span>
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#111111]">
              <Flame className="h-3.5 w-3.5 text-[#D95D39]" />
              Click any blueprint to pre-load into the Wizard
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {CAREER_TRACK_PREVIEWS.map((track) => (
              <button
                key={track.title}
                type="button"
                onClick={() => {
                  setFlow("manual");
                  setInterests(track.skills);
                  setWizardStep(1);
                }}
                className={`group rounded-2xl p-4 text-left transition hover:-translate-y-1 ${track.card}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${track.pill}`}
                  >
                    {track.badge}
                  </span>
                  <span className="font-mono text-[10px] font-semibold opacity-80">
                    {track.timeline}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-sm font-extrabold">
                  {track.title}
                </h3>
                <p className="mt-1 font-mono text-[11px] font-bold opacity-90">
                  {track.avgBand}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {track.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-current/25 px-2 py-0.5 font-mono text-[10px] font-bold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Global Floating Q&A AI Chatbot */}
      <FloatingQaBot variant="ivory" />
    </div>
  );
};
