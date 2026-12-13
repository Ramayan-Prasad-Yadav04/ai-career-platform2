import React from "react";
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  GitBranch,
  Layers,
  Radar,
  Rocket,
  Sparkles,
  Zap,
} from "lucide-react";
import { FloatingQaBot } from "./FloatingQaBot";

interface LandingPageProps {
  onMoveForward: () => void;
}

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Scan GitHub or Build Profile",
    desc: "Choose autonomous GitHub repo & commit analysis OR complete our 3-step academic wizard (Interests, Degree, Stream, CGPA).",
    cardClass:
      "border-2 border-[#111111] bg-[#FAF6EE] text-[#111111] shadow-[6px_6px_0px_#111111]",
    badgeClass: "bg-[#111111] text-[#FAF6EE]",
    descClass: "text-[#4A453E]",
  },
  {
    step: "02",
    title: "Explore Interactive React Flow Graph",
    desc: "Navigate color-coded skill nodes, inspect curated docs & YouTube walkthroughs, and track Skill Radar deltas in real time.",
    cardClass:
      "border-2 border-[#111111] bg-[#111111] text-[#FAF6EE] shadow-[6px_6px_0px_#D95D39]",
    badgeClass: "bg-[#D95D39] text-[#FAF6EE]",
    descClass: "text-[#D8D0C3]",
  },
  {
    step: "03",
    title: "Close Gaps & Match Live Roles",
    desc: "Ask our AI Q&A Mentor anytime, ship deliverables to earn XP, and unlock Ready-Now internships and engineering roles.",
    cardClass:
      "border-2 border-[#111111] bg-[#D95D39] text-[#FAF6EE] shadow-[6px_6px_0px_#111111]",
    badgeClass: "bg-[#FAF6EE] text-[#111111]",
    descClass: "text-[#FFF3EB]",
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onMoveForward }) => {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#FAF6EE] text-[#111111]">
      {/* Subtle Architectural Ivory Grid & Warm Terracotta Glow */}
      <div
        className="pointer-events-none fixed inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(rgba(17,17,17,0.14) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />
      <div className="pointer-events-none fixed -top-36 right-1/5 h-[420px] w-[420px] rounded-full bg-[#D95D39]/15 blur-[130px]" />
      <div className="pointer-events-none fixed bottom-0 left-1/4 h-[380px] w-[380px] rounded-full bg-[#E8A57B]/20 blur-[140px]" />

      {/* Sticky Editorial Ivory & Black Navbar */}
      <nav className="sticky top-0 z-40 border-b border-[#111111]/12 bg-[#FAF6EE]/88 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#111111] text-[#FAF6EE] shadow-[3px_3px_0px_#D95D39]">
              <Cpu className="h-5 w-5 text-[#D95D39]" />
            </div>
            <div>
              <span className="font-display text-lg font-extrabold tracking-tight text-[#111111]">
                CareerPath <span className="text-[#D95D39]">AI</span>
              </span>
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5A5349]">
                Editorial Career Architecture
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-7 text-xs font-bold text-[#3D3831] md:flex">
            <a href="#showcase" className="transition hover:text-[#D95D39]">
              Visual Showcase
            </a>
            <a href="#journey" className="transition hover:text-[#D95D39]">
              3-Step Journey
            </a>
            <a href="#capabilities" className="transition hover:text-[#D95D39]">
              Capabilities
            </a>
          </div>

          <button
            type="button"
            onClick={onMoveForward}
            className="group inline-flex items-center gap-2 rounded-xl border-2 border-[#111111] bg-[#D95D39] px-4 py-2.5 font-display text-xs font-extrabold text-[#FAF6EE] shadow-[3px_3px_0px_#111111] transition hover:-translate-y-0.5 hover:bg-[#111111] hover:text-[#FAF6EE]"
          >
            Let&apos;s Move Forward for Career
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-8 lg:pt-18">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="animate-fade-up lg:col-span-6">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#F2E9DA] px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
              <Sparkles className="h-3.5 w-3.5 text-[#D95D39]" />
              Next-Gen EdTech &amp; Career Telemetry
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-[#111111] sm:text-5xl lg:text-6xl">
              Architect Your{" "}
              <span className="relative inline-block text-[#D95D39]">
                Dream Tech Career
                <span className="absolute inset-x-0 bottom-1 -z-10 h-3 bg-[#D95D39]/20" />
              </span>{" "}
              with Live AI Precision.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#453F37]">
              Stop guessing what to learn next.{" "}
              <strong className="font-bold text-[#111111]">CareerPath AI</strong>{" "}
              audits your{" "}
              <strong className="font-bold text-[#111111]">
                GitHub repositories
              </strong>{" "}
              or{" "}
              <strong className="font-bold text-[#111111]">
                academic profile
              </strong>
              , synthesizes an interactive skill graph, and guides every step
              with an embedded{" "}
              <strong className="font-bold text-[#C85A32]">
                AI Q&amp;A Mentor
              </strong>
              .
            </p>

            {/* Primary CTA: Let's Move Forward for Career */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onMoveForward}
                className="group inline-flex items-center gap-3 rounded-2xl border-2 border-[#111111] bg-[#111111] px-7 py-4 font-display text-sm font-extrabold text-[#FAF6EE] shadow-[6px_6px_0px_#D95D39] transition duration-200 hover:-translate-y-0.5 hover:bg-[#D95D39] hover:shadow-[6px_6px_0px_#111111]"
              >
                <Rocket className="h-4 w-4 text-[#D95D39] transition group-hover:text-[#FAF6EE]" />
                Let&apos;s Move Forward for Career
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>

              <a
                href="#showcase"
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#111111] bg-[#F2E9DA] px-6 py-4 font-display text-sm font-bold text-[#111111] transition hover:bg-[#E7DAC5]"
              >
                Explore Platform
              </a>
            </div>

            {/* Warm Ivory / Black / Terracotta Metrics Strip */}
            <div className="mt-10 grid grid-cols-3 gap-3">
              <div className="rounded-2xl border-2 border-[#111111] bg-[#F2E9DA] p-3.5">
                <div className="font-display text-xl font-extrabold text-[#111111]">
                  Dual-Flow
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#4A453E]">
                  GitHub + 3-Step Profile
                </div>
              </div>
              <div className="rounded-2xl border-2 border-[#111111] bg-[#D95D39] p-3.5 text-[#FAF6EE]">
                <div className="font-display text-xl font-extrabold">
                  Live Graph
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#FFF1E8]">
                  React Flow Skill Nodes
                </div>
              </div>
              <div className="rounded-2xl border-2 border-[#111111] bg-[#111111] p-3.5 text-[#FAF6EE]">
                <div className="font-display text-xl font-extrabold text-[#D95D39]">
                  24/7 Q&amp;A
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#DDD5C9]">
                  Context-Aware AI Mentor
                </div>
              </div>
            </div>
          </div>

          {/* Right Hero Visual Picture */}
          <div className="animate-float-slow relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-[28px] border-2 border-[#111111] bg-[#F2E9DA] p-3 shadow-[10px_10px_0px_#111111]">
              <div className="overflow-hidden rounded-[20px] border-2 border-[#111111] bg-[#FAF6EE]">
                <img
                  src="/images/landing-hero-terracotta.jpg"
                  alt="CareerPath AI editorial warm ivory, black and terracotta skill constellation"
                  className="h-[360px] w-full object-cover sm:h-[420px]"
                />
              </div>

              {/* Floating Black & Terracotta Telemetry Pills */}
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2.5 rounded-2xl border-2 border-[#111111] bg-[#111111] px-3.5 py-2.5 text-[#FAF6EE]">
                  <GitBranch className="h-4 w-4 text-[#D95D39]" />
                  <div>
                    <div className="font-mono text-[10px] font-bold text-[#D95D39]">
                      STACK VERIFIED
                    </div>
                    <div className="font-display text-xs font-bold">
                      TypeScript · Postgres · AI
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border-2 border-[#111111] bg-[#FAF6EE] px-3.5 py-2.5 text-[#111111]">
                  <Zap className="h-4 w-4 text-[#D95D39]" />
                  <div>
                    <div className="font-mono text-[10px] font-bold text-[#C85A32]">
                      JOB READINESS
                    </div>
                    <div className="font-display text-xs font-extrabold">
                      91% Internship Match
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Editorial Showcase Section with Pictures */}
      <section
        id="showcase"
        className="relative mx-auto max-w-7xl px-4 py-14 sm:px-8"
      >
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#C85A32]">
              Visual Architecture
            </span>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-[#111111] sm:text-4xl">
              Crafted for{" "}
              <span className="text-[#D95D39]">Clarity &amp; Momentum</span>
            </h2>
          </div>
          <p className="max-w-md text-sm font-medium text-[#4A453E]">
            Every screen gives you high-signal engineering clarity—from
            autonomous repository audits to interactive skill graphs and instant
            AI Q&amp;A.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {/* Card 1 */}
          <div className="overflow-hidden rounded-3xl border-2 border-[#111111] bg-[#F2E9DA] p-5 shadow-[8px_8px_0px_#111111] transition duration-300 hover:-translate-y-1">
            <div className="overflow-hidden rounded-2xl border-2 border-[#111111] bg-[#FAF6EE]">
              <img
                src="/images/landing-telemetry-terracotta.jpg"
                alt="Isometric black workstation with warm ivory and terracotta telemetry panels"
                className="h-64 w-full object-cover transition duration-500 hover:scale-105"
              />
            </div>
            <div className="mt-5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] bg-[#111111] px-3 py-1 font-mono text-[10px] font-bold text-[#FAF6EE]">
                <Compass className="h-3 w-3 text-[#D95D39]" />
                GITHUB &amp; PROFILE TELEMETRY
              </div>
              <h3 className="mt-3 font-display text-xl font-extrabold text-[#111111]">
                Deep Code &amp; Academic Signal Extraction
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#453F37]">
                Connect your GitHub handle to inspect commit frequency and
                language bytes, or use our{" "}
                <strong className="font-bold text-[#111111]">
                  3-step custom wizard
                </strong>{" "}
                for instant semester, stream, and CGPA calibration.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="overflow-hidden rounded-3xl border-2 border-[#111111] bg-[#111111] p-5 text-[#FAF6EE] shadow-[8px_8px_0px_#D95D39] transition duration-300 hover:-translate-y-1">
            <div className="overflow-hidden rounded-2xl border-2 border-[#D95D39]/50 bg-[#FAF6EE]">
              <img
                src="/images/landing-mentor-terracotta.jpg"
                alt="Warm ivory, matte black and terracotta AI career mentor sculpture"
                className="h-64 w-full object-cover transition duration-500 hover:scale-105"
              />
            </div>
            <div className="mt-5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D95D39] px-3 py-1 font-mono text-[10px] font-bold text-[#FAF6EE]">
                <Bot className="h-3 w-3" />
                AI MENTOR &amp; JOB MATCHER
              </div>
              <h3 className="mt-3 font-display text-xl font-extrabold text-[#FAF6EE]">
                Real-Time Q&amp;A + Role Readiness Scoring
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D8D0C3]">
                Click any skill node to open curated docs, video tutorials, and
                practice tasks—or ask the{" "}
                <strong className="font-bold text-[#F59E0B]">
                  AI Q&amp;A Chatbot
                </strong>{" "}
                about interviews, DSA balance, and job matching.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Journey */}
      <section
        id="journey"
        className="relative mx-auto max-w-7xl px-4 py-14 sm:px-8"
      >
        <div className="mb-8 text-center">
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#C85A32]">
            HOW IT WORKS
          </span>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-[#111111]">
            From Onboarding to Offer-Ready in{" "}
            <span className="text-[#D95D39]">3 Smooth Steps</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {JOURNEY_STEPS.map((item) => (
            <div
              key={item.step}
              className={`rounded-3xl p-6 transition hover:-translate-y-1 ${item.cardClass}`}
            >
              <span
                className={`inline-block rounded-xl px-3 py-1 font-mono text-xs font-extrabold ${item.badgeClass}`}
              >
                STEP {item.step}
              </span>
              <h3 className="mt-4 font-display text-lg font-extrabold">
                {item.title}
              </h3>
              <p className={`mt-2 text-sm leading-relaxed ${item.descClass}`}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Capabilities Strip */}
      <section
        id="capabilities"
        className="relative mx-auto max-w-7xl px-4 py-10 sm:px-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Layers,
              title: "Interactive React Flow",
              desc: "Color-coded skill nodes with animated dependency edges.",
            },
            {
              icon: Radar,
              title: "Recharts Skill Radar",
              desc: "Visualizes your exact delta vs. target industry roles.",
            },
            {
              icon: Briefcase,
              title: "Smart Job Matcher",
              desc: "Ready-Now vs. Stretch roles with compensation benchmarks.",
            },
            {
              icon: CheckCircle2,
              title: "Practice Checklists",
              desc: "Actionable mini-projects and curated video links per node.",
            },
          ].map((cap) => (
            <div
              key={cap.title}
              className="rounded-2xl border-2 border-[#111111] bg-[#F2E9DA] p-5 transition hover:-translate-y-0.5 hover:border-[#D95D39]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#111111] bg-[#111111] text-[#D95D39]">
                <cap.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 font-display text-sm font-extrabold text-[#111111]">
                {cap.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#4A453E]">
                {cap.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Final Bottom Career CTA Banner */}
      <section className="relative mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-8">
        <div className="relative overflow-hidden rounded-[32px] border-2 border-[#111111] bg-[#111111] p-8 text-[#FAF6EE] shadow-[10px_10px_0px_#D95D39] sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#D95D39]">
                READY TO BEGIN?
              </div>
              <h2 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
                Build your personalized{" "}
                <span className="text-[#D95D39]">CareerPath AI</span> workspace
                now.
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#D8D0C3]">
                Connect your GitHub or complete the 3-step academic wizard in
                under 30 seconds.
              </p>
            </div>

            <button
              type="button"
              onClick={onMoveForward}
              className="group inline-flex shrink-0 items-center gap-3 rounded-2xl border-2 border-[#FAF6EE] bg-[#D95D39] px-7 py-4 font-display text-sm font-extrabold text-[#FAF6EE] shadow-[4px_4px_0px_#FAF6EE] transition hover:scale-[1.03] hover:bg-[#FAF6EE] hover:text-[#111111]"
            >
              Let&apos;s Move Forward for Career
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>

      {/* Warm Ivory & Terracotta Floating AI Chatbot */}
      <FloatingQaBot variant="ivory" />
    </div>
  );
};
