import React, { useState } from "react";
import {
  Award,
  BookOpen,
  CheckSquare,
  Clock,
  ExternalLink,
  MessageSquarePlus,
  Square,
  Target,
  Video,
  X,
  Zap,
} from "lucide-react";
import type { NodeStatus, RoadmapNodeData } from "../types/workspace";

interface NodeInspectorDrawerProps {
  node: RoadmapNodeData | null;
  onClose: () => void;
  onStatusChange: (nodeId: string, status: NodeStatus) => void;
  onAskMentor: (node: RoadmapNodeData) => void;
}

const STATUS_OPTIONS: Array<{
  value: NodeStatus;
  label: string;
  activeClass: string;
}> = [
  {
    value: "pending",
    label: "Pending",
    activeClass: "bg-[#FEF3C7] text-[#92400E] shadow-[2px_2px_0px_#D97706]",
  },
  {
    value: "in_progress",
    label: "In Progress",
    activeClass: "bg-[#D95D39] text-[#FAF7F2] shadow-[2px_2px_0px_#111111]",
  },
  {
    value: "completed",
    label: "Completed",
    activeClass: "bg-[#059669] text-[#FAF7F2] shadow-[2px_2px_0px_#111111]",
  },
];

export const NodeInspectorDrawer: React.FC<NodeInspectorDrawerProps> = ({
  node,
  onClose,
  onStatusChange,
  onAskMentor,
}) => {
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});

  if (!node) return null;

  const toggleTask = (taskKey: string) => {
    setCheckedTasks((prev) => ({ ...prev, [taskKey]: !prev[taskKey] }));
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l-2 border-[#111111] bg-[#FAF7F2] text-[#111111] shadow-2xl">
      {/* Header */}
      <div className="border-b-2 border-[#111111] bg-[#111111] p-5 text-[#FAF7F2]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#EFE9DF] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                {node.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-[#D95D39] px-2 py-0.5 font-mono text-[10px] font-bold text-[#FAF7F2]">
                <Zap className="h-3 w-3" />+{node.xpReward} XP
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[#D8D0C3]">
                <Clock className="h-3.5 w-3.5 text-[#D95D39]" />
                {node.estimatedHours}h
              </span>
            </div>
            <h2 className="mt-2.5 font-display text-lg font-extrabold text-[#FAF7F2]">
              {node.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-xl border border-[#FAF7F2]/25 bg-[#FAF7F2]/10 p-2 text-[#FAF7F2] transition hover:bg-[#D95D39]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sub-Skills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#FAF7F2]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FAF7F2]">
            <Award className="h-3 w-3 text-[#D95D39]" />
            {node.difficulty}
          </span>
          {node.subSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-[#FAF7F2]/20 bg-[#1D1D1D] px-2 py-0.5 font-mono text-[10px] text-[#FAF7F2]"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {/* Status Switcher */}
        <div>
          <label className="mb-2 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#4A453E]">
            Execution Status
          </label>
          <div className="grid grid-cols-3 gap-2">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onStatusChange(node.id, opt.value)}
                className={`rounded-xl border-2 border-[#111111] py-2 font-mono text-xs font-bold transition ${
                  node.status === opt.value
                    ? opt.activeClass
                    : "bg-[#EFE9DF] text-[#111111] hover:bg-[#E4DAC9]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Description & Deliverable */}
        <div className="space-y-3 rounded-2xl border-2 border-[#111111] bg-[#EFE9DF] p-4">
          <div>
            <div className="mb-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#C85A32]">
              Overview
            </div>
            <p className="text-sm leading-relaxed text-[#111111]">
              {node.description}
            </p>
          </div>
          <div className="border-t border-[#111111]/15 pt-3">
            <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#059669]">
              <Target className="h-3.5 w-3.5" />
              Capstone Deliverable
            </div>
            <p className="text-xs font-semibold leading-relaxed text-[#111111]">
              {node.deliverable}
            </p>
          </div>
        </div>

        {/* Curated Resources */}
        <div>
          <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
            <BookOpen className="h-3.5 w-3.5 text-[#D95D39]" />
            Curated Resources
          </div>
          <div className="space-y-2">
            {node.resources.map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-3.5 py-2.5 text-xs font-semibold text-[#111111] transition hover:bg-[#D95D39] hover:text-[#FAF7F2]"
              >
                <span className="truncate font-mono">{url}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {/* Video Links */}
        <div>
          <div className="mb-2.5 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111]">
            <Video className="h-3.5 w-3.5 text-[#D95D39]" />
            Video Walkthroughs
          </div>
          <div className="space-y-2">
            {node.videoLinks.map((url) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-3.5 py-2.5 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-[#FAF7F2]"
              >
                <span className="truncate font-mono">{url}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {/* Practice Tasks */}
        <div>
          <div className="mb-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#C85A32]">
            Practice Tasks
          </div>
          <div className="space-y-2">
            {node.practiceTasks.map((task, idx) => {
              const key = `${node.id}-task-${idx}`;
              const checked = Boolean(checkedTasks[key]);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleTask(key)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border-2 border-[#111111] p-3 text-left text-xs font-medium transition ${
                    checked
                      ? "bg-[#D1FAE5] text-[#065F46]"
                      : "bg-[#EFE9DF] text-[#111111] hover:bg-[#E7DDD0]"
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#D95D39]" />
                  )}
                  <span className={checked ? "line-through opacity-80" : ""}>
                    {task}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="border-t-2 border-[#111111] bg-[#EFE9DF] p-4">
        <button
          type="button"
          onClick={() => onAskMentor(node)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#111111] bg-[#D95D39] px-4 py-3 font-display text-xs font-extrabold text-[#FAF7F2] shadow-[3px_3px_0px_#111111] transition hover:bg-[#111111]"
        >
          <MessageSquarePlus className="h-4 w-4" />
          Ask AI Mentor About This Skill
        </button>
      </div>
    </div>
  );
};
