import React from "react";

interface FormattedAnswerProps {
  text: string;
  theme?: "dark" | "ivory";
}

export const FormattedAnswer: React.FC<FormattedAnswerProps> = ({
  text,
  theme = "ivory",
}) => {
  const lines = text.split("\n");

  const boldClass =
    theme === "ivory"
      ? "font-bold text-[#C85A32]"
      : "font-bold text-yellow-200";
  const codeClass =
    theme === "ivory"
      ? "rounded border border-[#111111]/15 bg-[#EFE6D8] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#111111]"
      : "rounded border border-sky-400/30 bg-sky-500/15 px-1 py-0.5 font-mono text-[11px] text-sky-200";

  const renderInline = (line: string) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return tokens.map((token, idx) => {
      if (token.startsWith("**") && token.endsWith("**")) {
        return (
          <strong key={idx} className={boldClass}>
            {token.slice(2, -2)}
          </strong>
        );
      }
      if (token.startsWith("`") && token.endsWith("`")) {
        return (
          <code key={idx} className={codeClass}>
            {token.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={idx}>{token}</React.Fragment>;
    });
  };

  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (!line.trim()) {
          return <div key={i} className="h-1" />;
        }
        return (
          <p key={i} className="leading-relaxed">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
};
