import React from "react";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import type { JobMatchCard } from "../types/workspace";

interface JobMatchesPanelProps {
  jobs: JobMatchCard[];
  targetRole: string;
}

const TIER_STYLE: Record<
  JobMatchCard["match_tier"],
  { label: string; card: string; badge: string; bar: string; textMuted: string }
> = {
  ready_now: {
    label: "Ready Now",
    card: "bento-ivory",
    badge: "bg-[#059669] text-[#FAF7F2]",
    bar: "bg-[#059669]",
    textMuted: "text-[#453F37]",
  },
  stretch: {
    label: "Stretch Role",
    card: "bento-ivory-terracotta",
    badge: "bg-[#D95D39] text-[#FAF7F2]",
    bar: "bg-[#D95D39]",
    textMuted: "text-[#453F37]",
  },
  future_target: {
    label: "Future Target",
    card: "bento-black",
    badge: "bg-[#FAF7F2] text-[#111111]",
    bar: "bg-[#D95D39]",
    textMuted: "text-[#D8D0C3]",
  },
};

export const JobMatchesPanel: React.FC<JobMatchesPanelProps> = ({
  jobs,
  targetRole,
}) => {
  return (
    <section
      id="section-jobs"
      className="bento-ivory rounded-3xl p-6 sm:p-8"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#111111] px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#FAF7F2]">
            <Briefcase className="h-3.5 w-3.5 text-[#D95D39]" />
            05 // JOB OPPORTUNITIES &amp; ROLE MATCHER
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
            Curated Job Opportunities for{" "}
            <span className="text-[#D95D39]">{targetRole}</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm font-medium text-[#453F37]">
            Live readiness scores calibrated from your completed roadmap
            deliverables, verified tech stack, and academic standing.
          </p>
        </div>

        <span className="rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-4 py-2 font-mono text-xs font-extrabold text-[#111111]">
          {jobs.length} Matched Tracks · GET /api/jobs
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {jobs.map((job) => {
          const tier = TIER_STYLE[job.match_tier];
          const isBlack = job.match_tier === "future_target";

          return (
            <article
              key={job.role_title}
              className={`flex flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-1 ${tier.card}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-3 py-1 font-mono text-[11px] font-extrabold uppercase ${tier.badge}`}
                  >
                    {tier.label}
                  </span>
                  <div className="text-right">
                    <span className="font-display text-3xl font-extrabold">
                      {job.readiness_score}%
                    </span>
                    <div className="font-mono text-[10px] font-bold uppercase opacity-75">
                      Readiness
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div
                  className={`mt-3 h-2.5 w-full overflow-hidden rounded-full border ${
                    isBlack
                      ? "border-[#FAF7F2]/25 bg-[#242424]"
                      : "border-[#111111]/20 bg-[#EFE9DF]"
                  }`}
                >
                  <div
                    className={`h-full rounded-full ${tier.bar}`}
                    style={{ width: `${job.readiness_score}%` }}
                  />
                </div>

                <h3 className="mt-4 font-display text-xl font-extrabold leading-snug">
                  {job.role_title}
                </h3>
                <div className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-[#D95D39]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {job.compensation_band}
                </div>

                <p className={`mt-3 text-sm leading-relaxed ${tier.textMuted}`}>
                  {job.reasoning}
                </p>
              </div>

              <div
                className={`mt-6 space-y-4 border-t pt-4 ${
                  isBlack ? "border-[#FAF7F2]/15" : "border-[#111111]/15"
                }`}
              >
                {/* Company Tracks */}
                <div>
                  <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider opacity-75">
                    Target Hiring Tracks
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {job.company_tracks.map((track) => (
                      <span
                        key={track}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold ${
                          isBlack
                            ? "border-[#FAF7F2]/20 bg-[#1D1D1D] text-[#FAF7F2]"
                            : "border-[#111111]/25 bg-[#EFE9DF] text-[#111111]"
                        }`}
                      >
                        <Building2 className="h-3 w-3 text-[#D95D39]" />
                        {track}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Matched vs Missing */}
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {job.matched_skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-md bg-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FAF7F2]"
                      >
                        <CheckCircle2 className="h-3 w-3 text-[#059669]" />
                        {s}
                      </span>
                    ))}
                  </div>

                  {job.missing_skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {job.missing_skills.map((m) => (
                        <span
                          key={m}
                          className="inline-flex items-center gap-1 rounded-md border border-[#D95D39] bg-[#D95D39]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#C85A32]"
                        >
                          <AlertCircle className="h-3 w-3" />
                          Need: {m}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
