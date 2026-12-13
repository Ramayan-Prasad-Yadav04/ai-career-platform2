import React, { useEffect, useRef, useState } from "react";
import { Bot, MessageCircleQuestion, Send, Sparkles, X } from "lucide-react";
import { askMentorChatbot } from "../services/api";
import type { ChatMessage, WorkspaceState } from "../types/workspace";
import { FormattedAnswer } from "./FormattedAnswer";

interface FloatingQaBotProps {
  workspace?: WorkspaceState | null;
  variant?: "dark" | "ivory";
}

const STARTER_QUESTIONS = [
  "Should I connect GitHub or build a custom profile?",
  "How should I balance DSA vs Full-Stack projects?",
  "What skills matter most for an AI Full-Stack role?",
  "Does CGPA affect startup vs MNC shortlisting?",
];

export const FloatingQaBot: React.FC<FloatingQaBotProps> = ({
  workspace,
  variant = "ivory",
}) => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const isIvory = variant === "ivory";

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "qa-welcome",
      role: "assistant",
      content:
        "Hi! I am **CareerPath AI Assistant**. Ask me any specific question about **GitHub vs. Custom Profile**, **DSA vs. Projects**, **AI/Full-Stack roadmaps**, **CGPA**, or **salary & interview prep**!",
      timestamp: "ONLINE",
      followUpQuestions: STARTER_QUESTIONS.slice(0, 3),
    },
  ]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `qa-u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: time,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setDraft("");
    setLoading(true);

    try {
      const reply = await askMentorChatbot({
        question: trimmed,
        workspace,
        history: nextHistory,
      });

      const assistantMsg: ChatMessage = {
        id: `qa-a-${Date.now() + 1}`,
        role: "assistant",
        content: reply.answer,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        followUpQuestions: reply.followUpQuestions,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {open && (
        <div
          className={`fixed bottom-20 right-5 z-50 flex h-[520px] w-[400px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl shadow-2xl ${
            isIvory
              ? "border-2 border-[#111111] bg-[#FAF6EE] text-[#111111] shadow-[0_24px_60px_-15px_rgba(17,17,17,0.35)]"
              : "bento-surface bento-surface-glow-blue"
          }`}
        >
          {/* Header */}
          <div
            className={`flex items-center justify-between px-4 py-3.5 ${
              isIvory
                ? "border-b border-[#111111]/15 bg-[#111111] text-[#FAF6EE]"
                : "border-b border-yellow-400/20 bg-gradient-to-r from-blue-600/35 via-yellow-500/20 to-sky-500/25"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                  isIvory
                    ? "bg-[#D95D39] text-[#FAF6EE]"
                    : "border border-yellow-300/50 bg-blue-500/30 text-yellow-200"
                }`}
              >
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold">
                    CareerPath AI Chatbot
                  </span>
                  <span
                    className={`h-2 w-2 animate-pulse rounded-full ${
                      isIvory ? "bg-[#D95D39]" : "bg-emerald-400"
                    }`}
                  />
                </div>
                <p
                  className={`font-mono text-[10px] ${
                    isIvory ? "text-[#FAF6EE]/75" : "text-yellow-200/90"
                  }`}
                >
                  Smart Multi-Topic Q&amp;A Engine
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Chatbot"
              className={`rounded-lg p-1.5 transition ${
                isIvory
                  ? "border border-[#FAF6EE]/20 bg-[#FAF6EE]/10 text-[#FAF6EE] hover:bg-[#D95D39]"
                  : "border border-white/15 bg-white/[0.06] text-slate-200 hover:text-white"
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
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
                      ? isIvory
                        ? "bg-[#111111] font-semibold text-[#FAF6EE]"
                        : "border border-yellow-400/40 bg-gradient-to-br from-blue-600/45 to-sky-500/35 font-medium text-white"
                      : isIvory
                        ? "border border-[#111111]/12 bg-[#F2ECE1] text-[#1D1B18]"
                        : "border border-blue-400/25 bg-[#070B14]/95 text-slate-200"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <FormattedAnswer
                      text={msg.content}
                      theme={isIvory ? "ivory" : "dark"}
                    />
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
                        onClick={() => void sendQuestion(fq)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                          isIvory
                            ? "border border-[#D95D39]/40 bg-[#D95D39]/10 text-[#A83E1E] hover:bg-[#D95D39] hover:text-[#FAF6EE]"
                            : "border border-blue-400/35 bg-blue-500/15 text-sky-200 hover:border-yellow-400/60 hover:bg-yellow-500/15 hover:text-yellow-200"
                        }`}
                      >
                        <Sparkles
                          className={`h-2.5 w-2.5 ${
                            isIvory ? "text-[#D95D39]" : "text-yellow-300"
                          }`}
                        />
                        {fq}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 font-mono text-[11px] ${
                  isIvory
                    ? "border border-[#D95D39]/35 bg-[#D95D39]/10 text-[#C85A32]"
                    : "border border-yellow-400/30 bg-yellow-500/10 text-yellow-200"
                }`}
              >
                <span
                  className={`h-2 w-2 animate-ping rounded-full ${
                    isIvory ? "bg-[#D95D39]" : "bg-sky-400"
                  }`}
                />
                Analyzing question...
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(draft);
            }}
            className={`flex items-center gap-2 p-3 ${
              isIvory
                ? "border-t border-[#111111]/12 bg-[#F2ECE1]"
                : "border-t border-white/10 bg-[#070B14]/90"
            }`}
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask anything (GitHub, DSA, Docker, AI, salary)..."
              className={`flex-1 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none ${
                isIvory
                  ? "border border-[#111111]/20 bg-[#FAF6EE] text-[#111111] placeholder:text-[#6B655D] focus:border-[#D95D39]"
                  : "border border-blue-400/25 bg-[#0E1629] text-white placeholder:text-slate-400 focus:border-yellow-400/60"
              }`}
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send question"
              className={`flex h-9 w-9 items-center justify-center rounded-xl font-bold transition hover:scale-105 disabled:opacity-50 ${
                isIvory
                  ? "bg-[#D95D39] text-[#FAF6EE] hover:bg-[#B84725]"
                  : "bg-byb-gradient text-slate-950"
              }`}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 rounded-full px-4 py-3 font-display text-xs font-bold transition hover:scale-105 ${
          isIvory
            ? "border-2 border-[#111111] bg-[#D95D39] text-[#FAF6EE] shadow-[0_12px_30px_-6px_rgba(217,93,57,0.55)]"
            : "border border-yellow-300/60 bg-byb-gradient text-slate-950 shadow-[0_0_32px_-4px_rgba(250,204,21,0.7)]"
        }`}
      >
        <MessageCircleQuestion className="h-4 w-4" />
        {open ? "Hide AI Q&A" : "Ask AI Chatbot"}
      </button>
    </>
  );
};
