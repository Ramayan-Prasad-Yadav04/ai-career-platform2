import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  CircleDot,
  Clock,
  Compass,
  Cpu,
  ExternalLink,
  Flame,
  GitBranch,
  GraduationCap,
  Layers,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  Video,
  Zap,
} from "lucide-react";
import { askMentorChatbot, computeRadarFromNodes } from "../services/api";
import type {
  ChatMessage,
  NodeStatus,
  ResumeEvaluationResult,
  RoadmapNodeData,
  WorkspaceState,
} from "../types/workspace";
import { JobMatchesPanel } from "./JobMatchesPanel";
import { MentorChatPanel } from "./MentorChatPanel";
import { NodeInspectorDrawer } from "./NodeInspectorDrawer";
import { ResumeEvaluatorPanel } from "./ResumeEvaluatorPanel";
import { RoadmapCanvas } from "./RoadmapCanvas";
import { SkillRadarPanel } from "./SkillRadarPanel";

interface WorkspaceDashboardProps {
  initialWorkspace: WorkspaceState;
  onResetOnboarding: () => void;
  onBackToLanding: () => void;
}

export const WorkspaceDashboard: React.FC<WorkspaceDashboardProps> = ({
  initialWorkspace,
  onResetOnboarding,
  onBackToLanding,
}) => {
  const [workspace, setWorkspace] = useState<WorkspaceState>(initialWorkspace);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    initialWorkspace.nodes[2]?.id ?? initialWorkspace.nodes[0]?.id ?? null
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isChatThinking, setIsChatThinking] = useState(false);
  const [resumeEvaluation, setResumeEvaluation] =
    useState<ResumeEvaluationResult | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      content: `Telemetry synced for **${initialWorkspace.targetRole}**. Explore your **Skills of Interest**, **Academic Background**, **Career Roadmap**, **Learning Modules**, **PDF Resume Evaluator**, and **Job Opportunities** below—or ask me any career/tech question!`,
      timestamp: "NOW",
      followUpQuestions: [
        "What is my highest-leverage skill gap?",
        "Give me a 2-hour sprint plan",
      ],
    },
  ]);

  const selectedNode = useMemo(
    () => workspace.nodes.find((n) => n.id === selectedNodeId) ?? null,
    [workspace.nodes, selectedNodeId]
  );

  const progressStats = useMemo(() => {
    const total = workspace.nodes.length;
    const completed = workspace.nodes.filter(
      (n) => n.status === "completed"
    ).length;
    const inProgress = workspace.nodes.filter(
      (n) => n.status === "in_progress"
    ).length;
    const pending = total - completed - inProgress;
    const totalHours = workspace.nodes.reduce(
      (sum, n) => sum + n.estimatedHours,
      0
    );
    const doneHours = workspace.nodes
      .filter((n) => n.status === "completed")
      .reduce((sum, n) => sum + n.estimatedHours, 0);
    const earnedXp = workspace.nodes
      .filter((n) => n.status === "completed")
      .reduce((sum, n) => sum + n.xpReward, 0);
    const totalXp = workspace.nodes.reduce((sum, n) => sum + n.xpReward, 0);
    const readiness =
      totalHours > 0
        ? Math.min(98, 42 + Math.round((doneHours / totalHours) * 56))
        : 60;
    return {
      total,
      completed,
      inProgress,
      pending,
      totalHours,
      doneHours,
      earnedXp,
      totalXp,
      readiness,
    };
  }, [workspace.nodes]);

  const handleStatusChange = (nodeId: string, status: NodeStatus) => {
    setWorkspace((prev) => {
      const updatedNodes = prev.nodes.map((n) =>
        n.id === nodeId ? { ...n, status } : n
      );
      return {
        ...prev,
        nodes: updatedNodes,
        radarData: computeRadarFromNodes(updatedNodes, prev.verifiedStack),
      };
    });
  };

  const handleSendMessage = async (text: string) => {
    if (isChatThinking) return;
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: nowLabel,
      contextNodeTitle: selectedNode?.title,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setIsChatThinking(true);

    try {
      const reply = await askMentorChatbot({
        question: text,
        workspace: { ...workspace, overallReadiness: progressStats.readiness },
        focusedNode: selectedNode,
        history: nextHistory,
      });

      const replyMsg: ChatMessage = {
        id: `assistant-${Date.now() + 1}`,
        role: "assistant",
        content: reply.answer,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        followUpQuestions: reply.followUpQuestions,
      };
      setMessages((prev) => [...prev, replyMsg]);
    } finally {
      setIsChatThinking(false);
    }
  };

  const handleAskMentorFromDrawer = (node: RoadmapNodeData) => {
    setDrawerOpen(false);
    void handleSendMessage(
      `Give me a step-by-step study plan & interview tips for ${node.title}`
    );
  };

  const handleJumpToNodeTitle = (title: string) => {
    const found = workspace.nodes.find((n) =>
      n.title.toLowerCase().includes(title.toLowerCase())
    );
    if (found) {
      setSelectedNodeId(found.id);
      setDrawerOpen(true);
    }
  };

  const sortedNodes = useMemo(
    () => [...workspace.nodes].sort((a, b) => a.position - b.position),
    [workspace.nodes]
  );

  const cgpaValue = workspace.manualProfile.academics.CGPA;
  const academicStanding =
    cgpaValue >= 8.5
      ? "Tier-1 Cutoff Cleared"
      : cgpaValue >= 7.5
        ? "Strong Placement Eligible"
        : "Focus on Proof-of-Work";

  return (
    <div className="min-h-screen bg-[#EFE9DF] px-4 py-6 pb-20 text-[#111111] sm:px-6 lg:px-10">
      {/* Top Telemetry Header */}
      <header className="bento-ivory mx-auto mb-7 max-w-[1600px] rounded-3xl px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBackToLanding}
              title="Return to Landing Page"
              className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#111111] text-[#D95D39] shadow-[3px_3px_0px_#D95D39] transition hover:scale-105"
            >
              <Cpu className="h-6 w-6" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#111111]">
                  CareerPath <span className="text-[#D95D39]">AI</span>
                </h1>
                <span className="rounded-full bg-[#D95D39] px-3 py-0.5 font-mono text-[11px] font-extrabold uppercase text-[#FAF7F2]">
                  {workspace.targetRole}
                </span>
                <span className="rounded-full border border-[#111111] bg-[#EFE9DF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                  {workspace.engineMode === "live_api"
                    ? "LIVE API"
                    : "INTERACTIVE ENGINE"}
                </span>
              </div>
              <p className="mt-1 text-xs font-semibold text-[#4A453E]">
                {workspace.profileSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="hidden items-center gap-2.5 rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] px-4 py-2 font-mono text-xs font-bold xl:flex">
              <span className="inline-flex items-center gap-1.5 text-[#92400E]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                {progressStats.pending} Pending
              </span>
              <span className="text-[#111111]/25">|</span>
              <span className="inline-flex items-center gap-1.5 text-[#C85A32]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#D95D39]" />
                {progressStats.inProgress} Active
              </span>
              <span className="text-[#111111]/25">|</span>
              <span className="inline-flex items-center gap-1.5 text-[#065F46]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" />
                {progressStats.completed} Done
              </span>
            </div>

            <button
              type="button"
              onClick={onResetOnboarding}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#111111] px-4 py-2.5 font-mono text-xs font-extrabold text-[#FAF7F2] shadow-[3px_3px_0px_#D95D39] transition hover:bg-[#D95D39]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Re-Scan Profile
            </button>
          </div>
        </div>

        {/* Quick Section Jump Strip */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#111111]/12 pt-4">
          <span className="mr-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A453E]">
            Jump to:
          </span>
          {[
            { href: "#section-profile", label: "01 Skills & Academics" },
            { href: "#section-roadmap", label: "02 Career Roadmap" },
            { href: "#section-learning", label: "03 Learning Roadmap" },
            { href: "#section-resume", label: "04 Resume PDF Audit" },
            { href: "#section-jobs", label: "05 Job Opportunities" },
          ].map((nav) => (
            <a
              key={nav.href}
              href={nav.href}
              className="rounded-xl border border-[#111111] bg-[#EFE9DF] px-3 py-1.5 font-mono text-[11px] font-bold text-[#111111] transition hover:bg-[#D95D39] hover:text-[#FAF7F2]"
            >
              {nav.label}
            </a>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] space-y-8">
        {/* Bold KPI Telemetry Strip */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="bento-ivory flex items-center justify-between rounded-3xl p-5">
            <div>
              <div className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#059669]">
                JOB READINESS SCORE
              </div>
              <div className="mt-1 font-display text-3xl font-extrabold text-[#111111]">
                {progressStats.readiness}%
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[#4A453E]">
                {progressStats.completed}/{progressStats.total} roadmap nodes
                shipped
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#059669] text-[#FAF7F2]">
              <Briefcase className="h-6 w-6" />
            </div>
          </div>

          <div className="bento-terracotta flex items-center justify-between rounded-3xl p-5">
            <div>
              <div className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#FFF1E8]">
                SKILL XP EARNED
              </div>
              <div className="mt-1 font-display text-3xl font-extrabold">
                {progressStats.earnedXp}
                <span className="font-mono text-sm font-bold opacity-85">
                  {" "}
                  / {progressStats.totalXp}
                </span>
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[#FFF1E8]">
                {progressStats.doneHours}h of {progressStats.totalHours}h logged
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#FAF7F2] text-[#D95D39]">
              <Trophy className="h-6 w-6" />
            </div>
          </div>

          <div className="bento-black flex items-center justify-between rounded-3xl p-5">
            <div>
              <div className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#D95D39]">
                WEEKLY SPRINT CADENCE
              </div>
              <div className="mt-1 font-display text-3xl font-extrabold">
                {workspace.streakDays}d Streak
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[#D8D0C3]">
                Target pace: {workspace.weeklySprintHours} hrs / week
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D95D39] text-[#FAF7F2]">
              <Flame className="h-6 w-6" />
            </div>
          </div>

          <div className="bento-ivory-terracotta flex items-center justify-between rounded-3xl p-5">
            <div>
              <div className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#C85A32]">
                RESUME PDF SCORE
              </div>
              <div className="mt-1 font-display text-3xl font-extrabold text-[#111111]">
                {resumeEvaluation
                  ? `${resumeEvaluation.resume_score}/100`
                  : "Pending"}
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[#4A453E]">
                {resumeEvaluation
                  ? `ATS ${resumeEvaluation.ats_compatibility}% · ${resumeEvaluation.detected_skills.length} skills`
                  : "Upload PDF in Section 04"}
              </div>
            </div>
            <a
              href="#section-resume"
              className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#111111] text-[#D95D39] transition hover:bg-[#D95D39] hover:text-[#FAF7F2]"
            >
              <Zap className="h-6 w-6" />
            </a>
          </div>
        </section>

        {/* SECTION 01: Dedicated Spacious Analysis of Skills of Interest & Academic Background */}
        <section
          id="section-profile"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Skills of Interest Analysis */}
          <div className="bento-ivory rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#111111] px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#FAF7F2]">
                <Compass className="h-3.5 w-3.5 text-[#D95D39]" />
                01A // ANALYSIS OF SKILLS OF INTEREST
              </span>
              <span className="rounded-full border border-[#111111] bg-[#EFE9DF] px-3 py-1 font-mono text-[11px] font-bold text-[#111111]">
                {workspace.manualProfile.interests.length} Interests ·{" "}
                {workspace.verifiedStack.length} Verified Stack
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
              Your Core Interests &amp;{" "}
              <span className="text-[#D95D39]">Verified Stack Matrix</span>
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#453F37]">
              Evaluated against market demand for{" "}
              <strong className="font-bold text-[#111111]">
                {workspace.targetRole}
              </strong>{" "}
              and alternative tracks ({workspace.targetRoles.join(" · ")}).
            </p>

            {/* Bold Interest Cards */}
            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {workspace.manualProfile.interests.map((interest, idx) => {
                const matchingNode = workspace.nodes.find(
                  (n) =>
                    n.title.toLowerCase().includes(interest.toLowerCase().split(" ")[0] ?? "") ||
                    n.subSkills.some((s) =>
                      s.toLowerCase().includes(interest.toLowerCase().split(" ")[0] ?? "")
                    )
                );
                const strengthPct = Math.min(94, 68 + ((idx * 9) % 24));
                return (
                  <div
                    key={interest}
                    className="rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-extrabold text-[#111111]">
                        {interest}
                      </span>
                      <span className="rounded-md bg-[#D95D39] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#FAF7F2]">
                        {strengthPct}% Fit
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full border border-[#111111]/20 bg-[#FAF7F2]">
                      <div
                        className="h-full rounded-full bg-[#111111]"
                        style={{ width: `${strengthPct}%` }}
                      />
                    </div>
                    <div className="mt-2 text-[11px] font-semibold text-[#4A453E]">
                      {matchingNode
                        ? `Linked Node: ${matchingNode.title}`
                        : `Aligned with ${workspace.targetRole} track`}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Verified Technical Stack Strip */}
            <div className="mt-6 rounded-2xl border-2 border-[#111111] bg-[#FAF7F2] p-4">
              <div className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#C85A32]">
                VERIFIED TECHNICAL STACK SIGNALS
              </div>
              <div className="flex flex-wrap gap-2">
                {workspace.verifiedStack.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-3 py-1.5 font-mono text-xs font-extrabold text-[#111111]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#D95D39]" />
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Academic Background Showcase Card */}
          <div className="bento-black flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#D95D39] px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#FAF7F2]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  01B // ACADEMIC BACKGROUND
                </span>
                <span className="rounded-full border border-[#FAF7F2]/25 px-3 py-1 font-mono text-[10px] font-bold text-[#D8D0C3]">
                  {workspace.source === "github"
                    ? `GitHub: @${workspace.githubUsername}`
                    : "Custom Profile"}
                </span>
              </div>

              <h2 className="mt-4 font-display text-2xl font-extrabold text-[#FAF7F2] sm:text-3xl">
                {workspace.manualProfile.academics.degree} ·{" "}
                <span className="text-[#D95D39]">
                  {workspace.manualProfile.academics.stream}
                </span>
              </h2>
              <p className="mt-1.5 text-sm text-[#D8D0C3]">
                Academic telemetry calibrates foundational CS depth, semester
                pacing, and campus/off-campus eligibility thresholds.
              </p>

              {/* Big Distinct Metric Tiles */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#FAF7F2]/20 bg-[#1B1B1B] p-4">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#D95D39]">
                    CUMULATIVE GPA
                  </div>
                  <div className="mt-1 font-display text-3xl font-extrabold text-[#FAF7F2]">
                    {workspace.manualProfile.academics.CGPA.toFixed(2)}
                    <span className="text-base text-[#B8B0A4]"> / 10</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#2E2E2E]">
                    <div
                      className="h-full rounded-full bg-[#D95D39]"
                      style={{
                        width: `${Math.min(100, workspace.manualProfile.academics.CGPA * 10)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-[#FAF7F2]/20 bg-[#1B1B1B] p-4">
                  <div className="font-mono text-[10px] font-bold uppercase text-[#D95D39]">
                    CURRENT SEMESTER
                  </div>
                  <div className="mt-1 font-display text-3xl font-extrabold text-[#FAF7F2]">
                    SEM {workspace.manualProfile.academics.sem}
                    <span className="text-base text-[#B8B0A4]"> / 8</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#2E2E2E]">
                    <div
                      className="h-full rounded-full bg-[#059669]"
                      style={{
                        width: `${Math.min(100, (workspace.manualProfile.academics.sem / 8) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#D95D39]/50 bg-[#D95D39]/15 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase text-[#D95D39]">
                  <Award className="h-4 w-4" />
                  ELIGIBILITY STANDING
                </span>
                <span className="rounded-full bg-[#FAF7F2] px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-[#111111]">
                  {academicStanding}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#FAF7F2]">
                {cgpaValue >= 8
                  ? "Clears standard campus & MNC technical screening cutoffs. Prioritize deployed full-stack/AI projects and DSA fluency."
                  : "Pair steady academic progress with high-impact GitHub projects and live demos to stand out strongly in startup & off-campus hiring."}
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 02: Career Roadmap Canvas (React Flow) + Skill Radar + Dockable AI Mentor */}
        <section
          id="section-roadmap"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          <div className="bento-ivory flex flex-col rounded-3xl p-5 sm:p-6 lg:col-span-8 lg:min-h-[760px]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#D95D39] px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#FAF7F2]">
                  <GitBranch className="h-3.5 w-3.5" />
                  02 // INTERACTIVE CAREER ROADMAP (REACT FLOW)
                </span>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#111111]">
                  Interactive Skill Dependency Graph
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#453F37]">
                  Click any node to open the right-side inspector drawer with
                  curated docs, videos, and practice tasks.
                </p>
              </div>
            </div>

            <div className="flex-1">
              <RoadmapCanvas
                nodes={workspace.nodes}
                selectedNodeId={selectedNodeId}
                onSelectNode={(node) => {
                  setSelectedNodeId(node.id);
                  setDrawerOpen(true);
                }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-4">
            <div className="min-h-[340px]">
              <SkillRadarPanel
                data={workspace.radarData}
                targetRole={workspace.targetRole}
              />
            </div>

            <div className="flex-1">
              <MentorChatPanel
                workspace={{
                  ...workspace,
                  overallReadiness: progressStats.readiness,
                }}
                focusedNode={selectedNode}
                messages={messages}
                isThinking={isChatThinking}
                onSendMessage={(text) => void handleSendMessage(text)}
              />
            </div>
          </div>
        </section>

        {/* SECTION 03: Dedicated Spacious Learning Roadmap & Skill-Gap Priorities */}
        <section
          id="section-learning"
          className="bento-ivory rounded-3xl p-6 sm:p-8"
        >
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#111111] px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#FAF7F2]">
                <Layers className="h-3.5 w-3.5 text-[#D95D39]" />
                03 // LEARNING ROADMAP &amp; SKILL-GAP CURRICULUM
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
                Step-by-Step{" "}
                <span className="text-[#D95D39]">Learning Modules</span> &amp;
                Priority Gaps
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm font-medium text-[#453F37]">
                Follow this ordered curriculum from foundational mastery to
                capstone execution. Click any module to inspect tasks or toggle
                progress.
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-4 py-2 font-mono text-xs font-extrabold text-[#111111]">
              {progressStats.doneHours}h Completed ·{" "}
              {progressStats.totalHours - progressStats.doneHours}h Remaining
            </div>
          </div>

          {/* Priority Skill Gaps Strip */}
          <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-3">
            {workspace.skillGaps.map((gap) => (
              <div
                key={gap.skill}
                className="rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] p-4 shadow-[4px_4px_0px_#D95D39]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase text-[#C85A32]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {gap.priority} GAP
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-sm font-extrabold text-[#111111]">
                  {gap.skill}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#453F37]">
                  {gap.gap_reason}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    handleJumpToNodeTitle(gap.recommended_node_title)
                  }
                  className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-extrabold text-[#111111] underline decoration-[#D95D39] decoration-2 underline-offset-4 hover:text-[#D95D39]"
                >
                  Jump to {gap.recommended_node_title}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Sequential Learning Roadmap Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
            {sortedNodes.map((node, index) => {
              const statusBadge =
                node.status === "completed"
                  ? "bg-[#059669] text-[#FAF7F2]"
                  : node.status === "in_progress"
                    ? "bg-[#D95D39] text-[#FAF7F2]"
                    : "bg-[#FEF3C7] text-[#92400E] border border-[#111111]";

              return (
                <div
                  key={node.id}
                  className="flex flex-col justify-between rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] p-5 shadow-[4px_4px_0px_#111111] transition hover:-translate-y-1"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#D95D39]">
                        MODULE 0{index + 1}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${statusBadge}`}
                      >
                        {node.status === "completed" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : node.status === "in_progress" ? (
                          <PlayCircle className="h-3 w-3" />
                        ) : (
                          <CircleDot className="h-3 w-3" />
                        )}
                        {node.status.replace("_", " ")}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-base font-extrabold leading-snug text-[#111111]">
                      {node.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#453F37]">
                      {node.description}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1">
                      {node.subSkills.map((sk) => (
                        <span
                          key={sk}
                          className="rounded-md border border-[#111111]/20 bg-[#FAF7F2] px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 border-t border-[#111111]/15 pt-3">
                    <div className="flex items-center justify-between font-mono text-[11px] font-bold text-[#111111]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#D95D39]" />
                        {node.estimatedHours}h · {node.difficulty}
                      </span>
                      <span className="text-[#C85A32]">+{node.xpReward} XP</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedNodeId(node.id);
                          setDrawerOpen(true);
                        }}
                        className="flex-1 rounded-xl border-2 border-[#111111] bg-[#111111] px-3 py-2 font-display text-xs font-bold text-[#FAF7F2] transition hover:bg-[#D95D39]"
                      >
                        Open Module
                      </button>
                      {node.resources[0] && (
                        <a
                          href={node.resources[0]}
                          target="_blank"
                          rel="noreferrer"
                          title="Open primary docs"
                          className="rounded-xl border-2 border-[#111111] bg-[#FAF7F2] p-2 text-[#111111] transition hover:bg-[#D95D39] hover:text-[#FAF7F2]"
                        >
                          <BookOpen className="h-4 w-4" />
                        </a>
                      )}
                      {node.videoLinks[0] && (
                        <a
                          href={node.videoLinks[0]}
                          target="_blank"
                          rel="noreferrer"
                          title="Open video walkthrough"
                          className="rounded-xl border-2 border-[#111111] bg-[#FAF7F2] p-2 text-[#111111] transition hover:bg-[#D95D39] hover:text-[#FAF7F2]"
                        >
                          <Video className="h-4 w-4" />
                        </a>
                      )}
                      {node.resources[0] && (
                        <a
                          href={node.resources[0]}
                          target="_blank"
                          rel="noreferrer"
                          className="sr-only"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 04: PDF Resume Upload & AI Evaluation */}
        <div id="section-resume">
          <ResumeEvaluatorPanel
            targetRole={workspace.targetRole}
            requiredSkills={workspace.verifiedStack}
            authToken={workspace.authToken}
            evaluation={resumeEvaluation}
            onEvaluated={setResumeEvaluation}
          />
        </div>

        {/* SECTION 05: Spacious Job Opportunities & Readiness Matcher */}
        <JobMatchesPanel
          jobs={workspace.jobs}
          targetRole={workspace.targetRole}
        />
      </div>

      {/* Right-Side Slide-Over Node Inspector Drawer */}
      <NodeInspectorDrawer
        node={drawerOpen ? selectedNode : null}
        onClose={() => setDrawerOpen(false)}
        onStatusChange={handleStatusChange}
        onAskMentor={handleAskMentorFromDrawer}
      />
    </div>
  );
};
