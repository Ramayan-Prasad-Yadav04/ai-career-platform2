import React from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Crosshair } from "lucide-react";
import type { RadarSkillPoint } from "../types/workspace";

interface SkillRadarPanelProps {
  data: RadarSkillPoint[];
  targetRole: string;
}

export const SkillRadarPanel: React.FC<SkillRadarPanelProps> = ({
  data,
  targetRole,
}) => {
  const strongest = [...data].sort((a, b) => b.userScore - a.userScore)[0];
  const biggestGap = [...data].sort(
    (a, b) => b.targetScore - b.userScore - (a.targetScore - a.userScore)
  )[0];

  return (
    <section className="bento-ivory flex h-full flex-col rounded-3xl p-5">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#C85A32]">
            <Crosshair className="h-3.5 w-3.5" />
            SKILL RADAR TELEMETRY
          </div>
          <h2 className="mt-1 font-display text-base font-extrabold text-[#111111]">
            User Skills vs. {targetRole}
          </h2>
        </div>

        <div className="flex items-center gap-3 font-mono text-[10px] font-bold">
          <span className="inline-flex items-center gap-1.5 text-[#111111]">
            <span className="h-2 w-2 rounded-full bg-[#111111]" />
            You
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#D95D39]">
            <span className="h-2 w-2 rounded-full bg-[#D95D39]" />
            Target
          </span>
        </div>
      </div>

      <div className="min-h-[225px] flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
            <PolarGrid stroke="rgba(17, 17, 17, 0.16)" />
            <PolarAngleAxis
              dataKey="axis"
              tick={{
                fill: "#111111",
                fontSize: 11,
                fontFamily: "JetBrains Mono",
                fontWeight: 700,
              }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              tick={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#111111",
                borderColor: "#D95D39",
                borderRadius: "12px",
                fontSize: "12px",
                color: "#FAF7F2",
              }}
            />
            <Radar
              name="Target Role"
              dataKey="targetScore"
              stroke="#D95D39"
              strokeWidth={2.2}
              strokeDasharray="4 4"
              fill="#D95D39"
              fillOpacity={0.22}
            />
            <Radar
              name="Your Skills"
              dataKey="userScore"
              stroke="#111111"
              strokeWidth={2.5}
              fill="#111111"
              fillOpacity={0.24}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <div className="rounded-xl border-2 border-[#111111] bg-[#EFE9DF] px-3 py-2">
          <div className="font-mono text-[10px] font-bold text-[#059669]">
            STRONGEST
          </div>
          <div className="truncate font-display text-xs font-extrabold text-[#111111]">
            {strongest ? `${strongest.axis} (${strongest.userScore}%)` : "—"}
          </div>
        </div>
        <div className="rounded-xl border-2 border-[#111111] bg-[#111111] px-3 py-2 text-[#FAF7F2]">
          <div className="font-mono text-[10px] font-bold text-[#D95D39]">
            TOP DELTA
          </div>
          <div className="truncate font-display text-xs font-extrabold">
            {biggestGap
              ? `${biggestGap.axis} (-${Math.max(0, biggestGap.targetScore - biggestGap.userScore)}%)`
              : "—"}
          </div>
        </div>
      </div>
    </section>
  );
};
