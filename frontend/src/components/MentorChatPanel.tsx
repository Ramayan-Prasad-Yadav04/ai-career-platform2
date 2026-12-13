import React, { useEffect, useRef, useState } from "react";
import { Bot, Maximize2, Minimize2, Send, Sparkles } from "lucide-react";
import type {
  ChatMessage,
  RoadmapNodeData,
  WorkspaceState,
} from "../types/workspace";
import { FormattedAnswer } from "./FormattedAnswer";

interface MentorChatPanelProps {
  workspace: WorkspaceState;
  focusedNode: RoadmapNodeData | null;
  messages: ChatMessage[];
  isThinking: boolean;
  onSendMessage: (text: string) => void;
}

const QUICK_PROMPTS = [
  "What is my highest-leverage gap right now?",
  "Give me a 2-hour sprint for today",
  "How should I balance DSA and projects?",
  "How ready am I for interviews?",
];

export const MentorChatPanel: React.FC<MentorChatPanelProps> = ({
  workspace,
  focusedNode,
  messages,
  isThinking,
  onSendMessage,
}) => {
  const [draft, setDraft] = useState("");
  const [isFloating, setIsFloating] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isThinking) return;
    onSendMessage(trimmed);
    setDraft("");
  };

  const containerClass = isFloating
    ? "fixed bottom-5 right-5 z-40 flex h-[510px] w-[420px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-3xl bento-ivory-terracotta shadow-2xl"
    : "bento-ivory-terracotta flex h-full min-h-[370px] flex-col overflow-hidden rounded-3xl";

  return (
    <section className={containerClass}>
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#111111] px-5 py-3.5 text-[#FAF7F2]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D95D39] text-[#FAF7F2]">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-sm font-extrabold">
                AI Mentor &amp; Q&amp;A Bot
              </h2>
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#D95D39]" />
            </div>
            <p className="font-mono text-[10px] text-[#D8D0C3]">
              {focusedNode
                ? `Context: ${focusedNode.title}`
                : `Target: ${workspace.targetRole}`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsFloating((v) => !v)}
          title={isFloating ? "Dock into Bento grid" : "Undock floating chat"}
          className="rounded-xl border border-[#FAF7F2]/20 bg-[#FAF7F2]/10 p-2 text-[#FAF7F2] transition hover:bg-[#D95D39]"
        >
          {isFloating ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Message Feed */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF7F2] p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs ${
                msg.role === "user"
                  ? "bg-[#111111] font-semibold text-[#FAF7F2]"
                  : "border border-[#111111]/15 bg-[#EFE9DF] text-[#111111]"
              }`}
            >
              {msg.contextNodeTitle && (
                <div className="mb-1 inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#D95D39]">
                  <Sparkles className="h-3 w-3" />
                  {msg.contextNodeTitle}
                </div>
              )}
              {msg.role === "assistant" ? (
                <FormattedAnswer text={msg.content} theme="ivory" />
              ) : (
                <p>{msg.content}</p>
              )}
            </div>

            {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {msg.followUpQuestions.map((fq) => (
                  <button
                    key={fq}
                    type="button"
                    onClick={() => onSendMessage(fq)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D95D39]/50 bg-[#D95D39]/10 px-2.5 py-1 text-[10px] font-bold text-[#A83E1E] transition hover:bg-[#D95D39] hover:text-[#FAF7F2]"
                  >
                    <Sparkles className="h-2.5 w-2.5" />
                    {fq}
                  </button>
                ))}
              </div>
            )}

            <span className="mt-1 font-mono text-[10px] text-[#6B645B]">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {isThinking && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#D95D39]/40 bg-[#D95D39]/10 px-3 py-2 font-mono text-[11px] font-bold text-[#C85A32]">
            <span className="h-2 w-2 animate-ping rounded-full bg-[#D95D39]" />
            Generating answer...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-1.5 overflow-x-auto bg-[#FAF7F2] px-4 pb-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSendMessage(prompt)}
            className="shrink-0 rounded-full border border-[#111111]/25 bg-[#EFE9DF] px-2.5 py-1 text-[11px] font-bold text-[#111111] transition hover:border-[#D95D39] hover:bg-[#D95D39] hover:text-[#FAF7F2]"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t-2 border-[#111111] bg-[#EFE9DF] p-3"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            focusedNode
              ? `Ask Q&A about ${focusedNode.title}...`
              : "Ask any question (DSA, jobs, stack, CGPA)..."
          }
          className="flex-1 rounded-xl border-2 border-[#111111] bg-[#FAF7F2] px-3.5 py-2.5 text-xs font-medium text-[#111111] placeholder:text-[#6B645B] focus:border-[#D95D39] focus:outline-none"
        />
        <button
          type="submit"
          disabled={isThinking}
          aria-label="Send message"
          className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#D95D39] text-[#FAF7F2] transition hover:bg-[#111111] disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </section>
  );
};
