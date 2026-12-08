import type { LeadStage } from "@/features/crm/types/types";

/** Funnel steps in pipeline order (Nurture / Lost / Junk are side exits, not steps). */
export const SALES_FUNNEL_STAGES: LeadStage[] = [
  "new",
  "attempting",
  "contacted",
  "qualified",
  "meeting",
  "proposal_sent",
  "negotiation",
  "won",
];

/** Speed-to-lead target (spec E8): first contact within 2 hours. */
export const SPEED_TO_LEAD_TARGET_HOURS = 2;

export const HOUR_MS = 3_600_000;
export const DAY_MS = 86_400_000;

/** Lost reason bucket for leads lost without a reason (older data). */
export const UNSPECIFIED_LOST_REASON = "unspecified";

/** CRM → Overview filter params (kept next to the page's `tab` param). */
export const SALES_FILTER_PARAM = { OWNER: "owner", SOURCE: "source" } as const;

/**
 * Leads list query keys the dashboard links to. Must match LEAD_PARAM in
 * crm/constants/leadList.ts; the date-range keys are read by the leads list too.
 */
export const LEADS_LINK_PARAM = {
  STAGE: "stage",
  OWNER: "owner",
  SOURCE: "source",
  FOLLOW_UP: "followUp",
  CREATED: "created",
  MOVED: "moved",
  CREATED_FROM: "created_from",
  CREATED_TO: "created_to",
  MOVED_FROM: "moved_from",
  MOVED_TO: "moved_to",
} as const;

export const SALES_TONE_VALUE_CLASS = {
  default: "text-foreground",
  good: "text-emerald-700 dark:text-emerald-300",
  bad: "text-destructive",
} as const;

/** KPI strip: one bordered card split by hairlines (gap-px on a border-coloured grid). */
export const SALES_KPI_STRIP_CLASS =
  "grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border shadow-xs md:grid-cols-3 xl:grid-cols-6";

export const SALES_TABLE_CLASS = "w-full min-w-[560px] text-sm";
export const SALES_TH_CLASS = "px-3 py-2 text-right text-xs font-semibold text-muted-foreground first:text-left";
export const SALES_TD_CLASS = "px-3 py-2.5 text-right tabular-nums first:text-left";
export const SALES_NUMBER_LINK_CLASS = "font-medium text-foreground hover:text-primary hover:underline";

/** Open (not Won / Lost / Junk) stages, for "open leads" links. */
export const SALES_OPEN_STAGES: LeadStage[] = [
  "new",
  "attempting",
  "contacted",
  "nurture",
  "qualified",
  "meeting",
  "proposal_sent",
  "negotiation",
];
