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

// Lost reason bucket for leads lost without a reason (older data)
export const UNSPECIFIED_LOST_REASON = "unspecified";

// The filters of the sales report in the address
export const SALES_FILTER_PARAM = { OWNER: "owner", SOURCE: "source" };

// On a phone the first column stands still while the numbers scroll sideways
const SALES_NAME_COLUMN_CLASS =
  "first:text-left max-sm:first:sticky max-sm:first:left-0 max-sm:first:min-w-24 max-sm:first:bg-card max-sm:first:pl-0";
// The box of a table reaches the edges of its card. The first and the last column keep the padding of the card
export const SALES_TABLE_BOX_CLASS = "-mx-card overflow-x-auto first:-mt-card";
export const SALES_TABLE_CLASS = "w-full min-w-[480px] text-sm sm:min-w-[560px] [&_:is(td,th):first-child]:pl-card [&_:is(td,th):last-child]:pr-card";
export const SALES_TH_CLASS = `px-2 py-2 text-right sm:px-3 ${SALES_NAME_COLUMN_CLASS}`;
export const SALES_TD_CLASS = `px-2 py-2.5 text-right tabular-nums sm:px-3 ${SALES_NAME_COLUMN_CLASS}`;
export const SALES_NUMBER_LINK_CLASS = "font-semibold text-foreground hover:text-primary hover:underline";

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
