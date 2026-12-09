import type { DealTotals, LeadDealType, LeadStage } from "@/features/crm/types/types";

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
  deal_type: LeadDealType;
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
  wonValue: DealTotals;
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
  wonValue: DealTotals;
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
