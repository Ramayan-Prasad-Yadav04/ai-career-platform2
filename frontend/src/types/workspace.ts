export type NodeStatus = "pending" | "in_progress" | "completed";

export interface AcademicsProfile {
  degree: string;
  stream: string;
  sem: number;
  CGPA: number;
}

export interface ManualProfile {
  interests: string[];
  academics: AcademicsProfile;
}

export interface RoadmapNodeData {
  id: string;
  title: string;
  description: string;
  category: string;
  estimatedHours: number;
  xpReward: number;
  difficulty: "Core" | "Intermediate" | "Advanced";
  subSkills: string[];
  deliverable: string;
  resources: string[];
  videoLinks: string[];
  practiceTasks: string[];
  status: NodeStatus;
  position: number;
}

export interface RadarSkillPoint {
  axis: string;
  userScore: number;
  targetScore: number;
}

export interface SkillGapItem {
  skill: string;
  priority: "critical" | "high" | "medium";
  gap_reason: string;
  recommended_node_title: string;
}

export interface JobMatchCard {
  role_title: string;
  match_tier: "ready_now" | "stretch" | "future_target";
  readiness_score: number;
  compensation_band: string;
  company_tracks: string[];
  matched_skills: string[];
  missing_skills: string[];
  reasoning: string;
}

export interface WorkspaceState {
  roadmapId?: string;
  authToken?: string;
  source: "github" | "manual_profile";
  engineMode: "live_api" | "local_preview";
  githubUsername?: string;
  manualProfile: ManualProfile;
  targetRole: string;
  targetRoles: string[];
  profileSummary: string;
  verifiedStack: string[];
  nodes: RoadmapNodeData[];
  radarData: RadarSkillPoint[];
  skillGaps: SkillGapItem[];
  jobs: JobMatchCard[];
  overallReadiness: number;
  streakDays: number;
  weeklySprintHours: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  contextNodeTitle?: string;
  followUpQuestions?: string[];
}

export interface ResumeSectionScore {
  section: string;
  score: number;
  feedback: string;
}

export interface ResumeRedFlag {
  issue: string;
  severity: "critical" | "high" | "medium";
  fix: string;
}

export interface ResumeBulletRewrite {
  original: string;
  improved: string;
  impact_reason: string;
}

export interface ResumeEvaluationResult {
  fileName: string;
  pageCount: number;
  characterCount: number;
  mode: "live_api" | "client_pdf_engine";
  resume_score: number;
  ats_compatibility: number;
  executive_summary: string;
  detected_skills: string[];
  recommended_roles: string[];
  strengths: string[];
  section_scores: ResumeSectionScore[];
  red_flags_and_gaps: ResumeRedFlag[];
  bullet_rewrites: ResumeBulletRewrite[];
}
