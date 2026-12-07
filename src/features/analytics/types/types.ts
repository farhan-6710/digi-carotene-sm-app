import type { AnalyticsQuickPeriodId } from "@/features/analytics/constants/analyticsFilters";
import type { LeadStage } from "@/features/crm/types/types";
import type { Post } from "@/features/posts-management/types/types";
import type { Client } from "@/features/clients-management/types/types";
import type { TeamMember } from "@/features/team-management/types/types";
import type { ProjectListItem } from "@/features/sm-projects/types/types";

export type AnalyticsDateFilterState =
  | { mode: "all" }
  | { mode: "period"; period: AnalyticsQuickPeriodId }
  | { mode: "range"; from: Date; to: Date };

export type AnalyticsResolvedDateRange = {
  from: Date;
  to: Date;
};

export type PostActivityLevel = 0 | 1 | 2 | 3 | 4;

export type DayContribution = {
  date: string;
  completedCount: number;
  level: PostActivityLevel;
  isFuture: boolean;
};

export type ContributionWeek = {
  index: number;
  days: (DayContribution | null)[];
};

export type MonthLabel = {
  label: string;
  startColumn: number;
  endColumn: number;
};

export type ContributionSummary = {
  totalCompleted: number;
  activeDays: number;
  bestDay: { date: string; count: number };
  currentStreak: number;
  longestStreak: number;
  missedDays: number;
};

export type AnalyticsStatTrend = "positive" | "negative";

export type AnalyticsStatCard = {
  label: string;
  value: string;
  delta: string;
  deltaLabel: string;
  trend: AnalyticsStatTrend;
};

export type PostsTopClient = {
  name: string;
  posts: number;
  posted: number;
  backlogs: number;
};

export type AnalyticsDataset = {
  posts: Post[];
  clients: Client[];
  teamMembers: TeamMember[];
  projects: ProjectListItem[];
};

export type CategoryDatum = {
  key: string;
  label: string;
  value: number;
  color: string;
};

export type LabeledValue = {
  label: string;
  value: number;
};

export type MonthlyTrendDatum = {
  month: string;
  posted: number;
  scheduled: number;
  notPosted: number;
};

export type EntityPostBreakdown = {
  id: string;
  name: string;
  meta?: string;
  total: number;
  posted: number;
  scheduled: number;
  notPosted: number;
};

// ─── Sales tab (spec E8) ─────────────────────────────────────────────────────

export type SalesLeadRow = {
  id: string;
  stage: LeadStage;
  owner_id: string | null;
  source: string | null;
  created_at: string;
  first_contacted_at: string | null;
  next_follow_up_at: string | null;
  expected_value_monthly: number | null;
  lost_reason: string | null;
};

export type SalesStageChange = {
  lead_id: string;
  to_stage: LeadStage;
  changed_at: string;
};

export type SalesActivityKind = "call" | "meeting" | "note" | "follow_up";

export type SalesActivityRow = {
  kind: SalesActivityKind;
  lead_id: string;
  owner_id: string | null;
  at: string;
};

export type SalesDashboardData = {
  leads: SalesLeadRow[];
  history: SalesStageChange[];
  activities: SalesActivityRow[];
};

/** Inclusive instants; null = all time. */
export type SalesPeriod = { from: Date; to: Date } | null;

export type SalesFilters = { ownerIds: string[]; sources: string[] };

export type SalesKpis = {
  newLeads: number;
  previousNewLeads: number | null;
  won: number;
  lost: number;
  winRate: number | null;
  wonValue: number;
  speedToLeadHours: number | null;
  salesCycleDays: number | null;
};

export type SalesFunnelStep = {
  stage: LeadStage;
  count: number;
  /** % lost vs the previous step; null on the first step. */
  dropPct: number | null;
};

export type SalesSourceRow = {
  source: string | null;
  leads: number;
  qualified: number;
  won: number;
  winRate: number | null;
  wonValue: number;
};

export type SalesRepRow = {
  ownerId: string;
  calls: number;
  meetings: number;
  notes: number;
  followUpsDone: number;
  leadsOwned: number;
  overdue: number;
};

export type SalesFollowUpHealth = { overdue: number; dueToday: number; noNextStep: number };

export type SalesLostReasonRow = { reason: string; count: number };

export type SalesDashboardMetrics = {
  kpis: SalesKpis;
  funnel: SalesFunnelStep[];
  sources: SalesSourceRow[];
  reps: SalesRepRow[];
  health: SalesFollowUpHealth;
  lostReasons: SalesLostReasonRow[];
};
