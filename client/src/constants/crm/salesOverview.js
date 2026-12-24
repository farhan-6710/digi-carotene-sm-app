// Funnel steps in pipeline order (Nurture / Lost / Junk are side exits, not steps)
export const SALES_FUNNEL_STAGES = [
  "new",
  "attempting",
  "contacted",
  "qualified",
  "meeting",
  "proposal_sent",
  "negotiation",
  "won",
];

// Speed-to-lead target (spec E8): first contact within 2 hours
export const SPEED_TO_LEAD_TARGET_HOURS = 2;

export const HOUR_MS = 3_600_000;
export const DAY_MS = 86_400_000;

// Lost reason bucket for leads lost without a reason (older data)
export const UNSPECIFIED_LOST_REASON = "unspecified";

// CRM → Overview filter params (kept next to the page's `tab` param)
export const SALES_FILTER_PARAM = { OWNER: "owner", SOURCE: "source" };

// The exact dates of a period in the links to the lead list. The other parts of a link are in LEAD_PARAM
export const LEADS_LINK_DATE_PARAM = {
  CREATED_FROM: "created_from",
  CREATED_TO: "created_to",
  MOVED_FROM: "moved_from",
  MOVED_TO: "moved_to",
};

export const SALES_TONE_VALUE_CLASS = {
  default: "text-foreground",
  good: "text-status-done",
  bad: "text-destructive",
};

// One card with a thin line between the numbers
export const SALES_KPI_GRID_CLASS =
  "grid grid-cols-2 gap-px overflow-hidden raised-card [--face:var(--border)] md:grid-cols-3 xl:grid-cols-6";

// On a phone the first column stands still while the numbers scroll sideways
const SALES_NAME_COLUMN_CLASS =
  "first:text-left max-sm:first:sticky max-sm:first:left-0 max-sm:first:min-w-24 max-sm:first:bg-card max-sm:first:pl-0";
export const SALES_TABLE_CLASS = "w-full min-w-[480px] text-sm sm:min-w-[560px]";
export const SALES_TH_CLASS = `px-2 py-2 text-right text-xs font-semibold text-muted-foreground sm:px-3 ${SALES_NAME_COLUMN_CLASS}`;
export const SALES_TD_CLASS = `px-2 py-2.5 text-right tabular-nums sm:px-3 ${SALES_NAME_COLUMN_CLASS}`;
export const SALES_NUMBER_LINK_CLASS = "font-medium text-foreground hover:text-primary hover:underline";

export const ACTIVITY_GRAINS = [
  { id: "day", label: "Daily" },
  { id: "week", label: "Weekly" },
  { id: "month", label: "Monthly" },
];

export const ACTIVITY_BUCKET_COUNT = 6;

export const ACTIVITY_COLUMNS = [
  { key: "newLeads", label: "New leads" },
  { key: "calls", label: "Calls" },
  { key: "meetings", label: "Meetings done" },
  { key: "proposals", label: "Proposals sent" },
  { key: "won", label: "Won" },
  { key: "lost", label: "Lost" },
];
