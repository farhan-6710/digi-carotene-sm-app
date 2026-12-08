import type { LeadStatusChip } from "@/features/crm/types/summaryComponents";
import type { LeadStage } from "@/features/crm/types/types";

export const LEAD_STATUS_STAGES: Record<Exclude<LeadStatusChip, "deleted">, LeadStage[]> = {
  active: ["new", "attempting", "contacted", "nurture", "qualified", "meeting", "proposal_sent", "negotiation"],
  won: ["won"],
  lost: ["lost", "junk"],
  all: [],
};

export const LEAD_STATUS_CHIPS: { value: LeadStatusChip; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
  { value: "all", label: "All" },
];

export const DELETED_CHIP: { value: LeadStatusChip; label: string } = { value: "deleted", label: "Deleted" };

/** Board value cards: which open stages add up in each. */
export const BOARD_SUMMARY_GROUPS: { label: string; stages: LeadStage[] }[] = [
  { label: "Early stage", stages: ["new", "attempting", "contacted", "nurture", "qualified"] },
  { label: "Meetings", stages: ["meeting"] },
  { label: "Proposals", stages: ["proposal_sent", "negotiation"] },
];
