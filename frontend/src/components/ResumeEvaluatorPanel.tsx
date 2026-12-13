import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileText,
  Sparkles,
  UploadCloud,
  Wand2,
} from "lucide-react";
import { evaluateResumePdf } from "../services/resumeEvaluator";
import type { ResumeEvaluationResult } from "../types/workspace";

interface ResumeEvaluatorPanelProps {
  targetRole: string;
  requiredSkills: string[];
  authToken?: string;
  evaluation: ResumeEvaluationResult | null;
  onEvaluated: (result: ResumeEvaluationResult) => void;
}

export const ResumeEvaluatorPanel: React.FC<ResumeEvaluatorPanelProps> = ({
  targetRole,
  requiredSkills,
  authToken,
  evaluation,
  onEvaluated,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const processFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg(null);
    setIsEvaluating(true);
    try {
      const result = await evaluateResumePdf({
        file,
        targetRole,
        requiredSkills,
        authToken,
      });
      onEvaluated(result);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to evaluate PDF resume."
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <section className="bento-ivory-terracotta rounded-3xl p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#111111] px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#FAF7F2]">
            <FileText className="h-3.5 w-3.5 text-[#D95D39]" />
            04 // PDF RESUME EVALUATOR &amp; ATS AUDIT
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
            Upload Your Resume PDF for{" "}
            <span className="text-[#D95D39]">AI Career Insights</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm font-medium text-[#453F37]">
            Drop your <strong className="font-bold text-[#111111]">.pdf resume</strong>{" "}
            to extract skills, benchmark ATS compatibility against{" "}
            <strong className="font-bold text-[#C85A32]">{targetRole}</strong>,
            spot red flags, and get quantified bullet rewrites.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isEvaluating}
          className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#111111] bg-[#D95D39] px-5 py-3 font-display text-xs font-extrabold text-[#FAF7F2] shadow-[4px_4px_0px_#111111] transition hover:-translate-y-0.5 hover:bg-[#111111] disabled:opacity-50"
        >
          <UploadCloud className="h-4 w-4" />
          {evaluation ? "Upload New Resume PDF" : "Select Resume PDF"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            void processFile(file);
            e.target.value = "";
          }}
        />
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          void processFile(file);
        }}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            fileInputRef.current?.click();
          }
        }}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
          isDragging
            ? "border-[#D95D39] bg-[#D95D39]/15"
            : "border-[#111111] bg-[#EFE9DF] hover:bg-[#E7DDD0]"
        }`}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#111111] bg-[#111111] text-[#D95D39]">
          {isEvaluating ? (
            <Sparkles className="h-6 w-6 animate-spin" />
          ) : evaluation ? (
            <FileCheck2 className="h-6 w-6" />
          ) : (
            <UploadCloud className="h-6 w-6" />
          )}
        </div>
        <div className="mt-3 font-display text-sm font-extrabold text-[#111111]">
          {isEvaluating
            ? "Extracting PDF text & running AI evaluation..."
            : evaluation
              ? `Evaluated: ${evaluation.fileName} (${evaluation.pageCount} page${evaluation.pageCount > 1 ? "s" : ""} · ${evaluation.characterCount.toLocaleString()} chars)`
              : "Drag & drop your Resume (.pdf) here, or click to browse"}
        </div>
        <p className="mt-1 font-mono text-[11px] font-semibold text-[#4A453E]">
          Text-based PDF up to 5 MB · Runs via POST /api/resume/evaluate or local
          PDF parser
        </p>
      </div>

      {errorMsg && (
        <div className="mt-4 rounded-2xl border-2 border-[#111111] bg-[#D95D39]/15 px-4 py-3 text-xs font-bold text-[#9A3412]">
          {errorMsg}
        </div>
      )}

      {/* Evaluation Insights */}
      {evaluation && (
        <div className="mt-7 space-y-6">
          {/* Score Cards + Executive Summary */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="bento-black rounded-2xl p-5 lg:col-span-3">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#D95D39]">
                OVERALL RESUME SCORE
              </div>
              <div className="mt-2 font-display text-4xl font-extrabold text-[#FAF7F2]">
                {evaluation.resume_score}
                <span className="text-lg text-[#B8B0A4]">/100</span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#2A2A2A]">
                <div
                  className="h-full rounded-full bg-[#D95D39]"
                  style={{ width: `${evaluation.resume_score}%` }}
                />
              </div>
              <div className="mt-3 font-mono text-xs font-bold text-[#FAF7F2]">
                ATS Match:{" "}
                <span className="text-[#D95D39]">
                  {evaluation.ats_compatibility}%
                </span>
              </div>
            </div>

            <div className="bento-sand rounded-2xl p-5 lg:col-span-9">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#C85A32]">
                  EXECUTIVE EVALUATION SUMMARY
                </span>
                <span className="rounded-full border border-[#111111] bg-[#FAF7F2] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                  {evaluation.mode === "live_api"
                    ? "LIVE LLM API"
                    : "PDF CONTENT ENGINE"}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-[#111111]">
                {evaluation.executive_summary}
              </p>

              <div className="mt-4">
                <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#4A453E]">
                  DETECTED TECHNICAL SKILLS ({evaluation.detected_skills.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.detected_skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-[#111111] bg-[#FAF7F2] px-2.5 py-1 font-mono text-[11px] font-bold text-[#111111]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4 Section Score Bars */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {evaluation.section_scores.map((sec) => (
              <div
                key={sec.section}
                className="rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-xs font-extrabold text-[#111111]">
                    {sec.section}
                  </span>
                  <span className="rounded-md bg-[#111111] px-2 py-0.5 font-mono text-xs font-extrabold text-[#FAF7F2]">
                    {sec.score}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[#111111]/20 bg-[#FAF7F2]">
                  <div
                    className="h-full rounded-full bg-[#D95D39]"
                    style={{ width: `${sec.score}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-medium leading-relaxed text-[#453F37]">
                  {sec.feedback}
                </p>
              </div>
            ))}
          </div>

          {/* Strengths + Red Flags + Bullet Rewrites */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Strengths & Recommended Roles */}
            <div className="rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] p-5 lg:col-span-5">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                <CheckCircle2 className="h-4 w-4" />
                KEY STRENGTHS
              </div>
              <ul className="mt-3 space-y-2.5">
                {evaluation.strengths.map((s) => (
                  <li
                    key={s}
                    className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-[#111111]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-t border-[#111111]/15 pt-4">
                <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[#C85A32]">
                  BEST-FIT ROLES FROM THIS RESUME
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.recommended_roles.map((role) => (
                    <span
                      key={role}
                      className="rounded-full bg-[#D95D39] px-3 py-1 font-mono text-[11px] font-bold text-[#FAF7F2]"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Red Flags & Actionable Fixes */}
            <div className="rounded-2xl border-2 border-[#111111] bg-[#FAF7F2] p-5 lg:col-span-7">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#D95D39]">
                <AlertTriangle className="h-4 w-4" />
                HIGH-PRIORITY FIXES &amp; GAPS
              </div>
              <div className="mt-3 space-y-3">
                {evaluation.red_flags_and_gaps.map((flag) => (
                  <div
                    key={flag.issue}
                    className="rounded-xl border-2 border-[#111111] bg-[#EFE9DF] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display text-xs font-extrabold text-[#111111]">
                        {flag.issue}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          flag.severity === "critical"
                            ? "bg-[#D95D39] text-[#FAF7F2]"
                            : "bg-[#111111] text-[#FAF7F2]"
                        }`}
                      >
                        {flag.severity}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[#453F37]">
                      <strong className="font-bold text-[#C85A32]">Fix:</strong>{" "}
                      {flag.fix}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bullet Rewrites */}
          {evaluation.bullet_rewrites.length > 0 && (
            <div className="rounded-2xl border-2 border-[#111111] bg-[#111111] p-5 text-[#FAF7F2]">
              <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#D95D39]">
                <Wand2 className="h-4 w-4" />
                AI-UPGRADED RESUME BULLETS
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {evaluation.bullet_rewrites.map((rw, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#FAF7F2]/15 bg-[#1B1B1B] p-4"
                  >
                    <div className="font-mono text-[10px] font-bold uppercase text-[#B8B0A4]">
                      BEFORE
                    </div>
                    <p className="mt-1 text-xs text-[#D8D0C3] line-through opacity-75">
                      {rw.original}
                    </p>
                    <div className="mt-3 flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#D95D39]">
                      <ArrowRight className="h-3 w-3" />
                      AFTER (HIGH-IMPACT)
                    </div>
                    <p className="mt-1 text-xs font-bold leading-relaxed text-[#FAF7F2]">
                      {rw.improved}
                    </p>
                    <p className="mt-2 text-[11px] text-[#B8B0A4]">
                      Why: {rw.impact_reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
