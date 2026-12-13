import React, { useMemo } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  BookOpen,
  CheckCircle2,
  CircleDot,
  Clock,
  PlayCircle,
  Zap,
} from "lucide-react";
import type { NodeStatus, RoadmapNodeData } from "../types/workspace";

interface CustomSkillNodeData extends Record<string, unknown> {
  node: RoadmapNodeData;
  isSelected: boolean;
}

type SkillFlowNode = Node<CustomSkillNodeData, "skillNode">;

const STATUS_THEME: Record<
  NodeStatus,
  {
    label: string;
    border: string;
    badge: string;
    minimap: string;
    topBar: string;
  }
> = {
  pending: {
    label: "Pending",
    border: "border-[#111111] shadow-[4px_4px_0px_#D97706]",
    badge: "border-[#111111] bg-[#FEF3C7] text-[#92400E]",
    minimap: "#D97706",
    topBar: "bg-[#F59E0B]",
  },
  in_progress: {
    label: "In Progress",
    border: "border-[#111111] shadow-[4px_4px_0px_#D95D39]",
    badge: "border-[#111111] bg-[#D95D39] text-[#FAF7F2]",
    minimap: "#D95D39",
    topBar: "bg-[#D95D39]",
  },
  completed: {
    label: "Completed",
    border: "border-[#111111] shadow-[4px_4px_0px_#059669]",
    badge: "border-[#111111] bg-[#059669] text-[#FAF7F2]",
    minimap: "#059669",
    topBar: "bg-[#059669]",
  },
};

const SkillNodeCard: React.FC<NodeProps<SkillFlowNode>> = ({ data }) => {
  const { node, isSelected } = data;
  const theme = STATUS_THEME[node.status];

  return (
    <div
      className={`group relative w-[284px] cursor-pointer overflow-hidden rounded-2xl border-2 bg-[#FAF7F2] p-4 transition-all duration-200 hover:-translate-y-0.5 ${
        theme.border
      } ${isSelected ? "ring-4 ring-[#D95D39]/40" : ""}`}
    >
      {/* Top accent stripe */}
      <div className={`absolute inset-x-0 top-0 h-1.5 ${theme.topBar}`} />

      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !border-2 !border-[#FAF7F2] !bg-[#111111]"
      />

      <div className="mb-2.5 mt-0.5 flex items-center justify-between gap-2">
        <span className="rounded-md border border-[#111111] bg-[#EFE9DF] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
          {node.category}
        </span>

        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${theme.badge}`}
        >
          {node.status === "completed" ? (
            <CheckCircle2 className="h-3 w-3" />
          ) : node.status === "in_progress" ? (
            <PlayCircle className="h-3 w-3" />
          ) : (
            <CircleDot className="h-3 w-3" />
          )}
          {theme.label}
        </span>
      </div>

      <h3 className="font-display text-sm font-extrabold leading-snug text-[#111111] group-hover:text-[#C85A32]">
        {node.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4A453E]">
        {node.description}
      </p>

      {/* Sub-skill pills */}
      <div className="mt-2.5 flex flex-wrap gap-1">
        {node.subSkills.slice(0, 3).map((skill) => (
          <span
            key={skill}
            className="rounded-md border border-[#111111]/20 bg-[#EFE9DF] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#111111]"
          >
            {skill}
          </span>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[#111111]/12 pt-2.5 font-mono text-[11px] font-bold text-[#111111]">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3 text-[#4A453E]" />
          {node.estimatedHours}h
        </span>
        <span className="inline-flex items-center gap-1 text-[#C85A32]">
          <Zap className="h-3 w-3" />+{node.xpReward} XP
        </span>
        <span className="inline-flex items-center gap-1">
          <BookOpen className="h-3 w-3 text-[#4A453E]" />
          {node.resources.length + node.videoLinks.length}
        </span>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !border-2 !border-[#FAF7F2] !bg-[#D95D39]"
      />
    </div>
  );
};

const nodeTypes = { skillNode: SkillNodeCard };

interface RoadmapCanvasProps {
  nodes: RoadmapNodeData[];
  selectedNodeId: string | null;
  onSelectNode: (node: RoadmapNodeData) => void;
}

export const RoadmapCanvas: React.FC<RoadmapCanvasProps> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
}) => {
  const flowNodes = useMemo<SkillFlowNode[]>(() => {
    const sorted = [...nodes].sort((a, b) => a.position - b.position);
    return sorted.map((node, index) => {
      const col = index % 2 === 0 ? 50 : 410;
      const row = Math.floor(index / 2) * 235 + (index % 2 === 1 ? 80 : 20);
      return {
        id: node.id,
        type: "skillNode",
        position: { x: col, y: row },
        data: {
          node,
          isSelected: node.id === selectedNodeId,
        },
      };
    });
  }, [nodes, selectedNodeId]);

  const flowEdges = useMemo<Edge[]>(() => {
    const sorted = [...nodes].sort((a, b) => a.position - b.position);
    const edges: Edge[] = [];
    for (let i = 0; i < sorted.length - 1; i++) {
      const current = sorted[i];
      const next = sorted[i + 1];
      if (!current || !next) continue;

      const stroke =
        current.status === "completed"
          ? "#059669"
          : current.status === "in_progress"
            ? "#D95D39"
            : "#111111";

      edges.push({
        id: `edge-${current.id}-${next.id}`,
        source: current.id,
        target: next.id,
        type: "smoothstep",
        animated: current.status === "in_progress",
        style: {
          stroke,
          strokeWidth: 2.2,
          opacity: current.status === "pending" ? 0.35 : 0.9,
        },
      });
    }
    return edges;
  }, [nodes]);

  return (
    <div className="relative h-full min-h-[540px] w-full overflow-hidden rounded-2xl border-2 border-[#111111] bg-[#EFE9DF]">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.18 }}
        minZoom={0.45}
        maxZoom={1.5}
        onNodeClick={(_event, flowNode) => {
          onSelectNode(flowNode.data.node);
        }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1.4}
          color="rgba(17, 17, 17, 0.2)"
        />
        <Controls showInteractive={false} />
        <MiniMap
          pannable
          zoomable
          nodeColor={(n) => {
            const skillNode = n as SkillFlowNode;
            return STATUS_THEME[skillNode.data.node.status].minimap;
          }}
          maskColor="rgba(239, 233, 223, 0.65)"
        />
      </ReactFlow>
    </div>
  );
};
