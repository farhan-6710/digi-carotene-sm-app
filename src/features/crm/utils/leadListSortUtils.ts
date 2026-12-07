import type { Lead, LeadStage } from "@/features/crm/types/types";
import type { LeadSortDir, LeadSortKey } from "@/features/crm/types/leadListTypes";

function time(iso: string | null): number | null {
  return iso ? new Date(iso).getTime() : null;
}

function sortValue(lead: Lead, key: LeadSortKey, stageOrder: LeadStage[]): number | null {
  if (key === "next_follow_up") return time(lead.next_follow_up_at);
  if (key === "last_activity") return time(lead.last_activity_at);
  if (key === "stage") return stageOrder.indexOf(lead.stage);
  if (key === "expected_value") return lead.expected_value_monthly;
  return time(lead.created_at);
}

/**
 * Returns a sorted copy. Empty values (no follow-up, no activity, no value) always go last.
 * Ties fall back to newest created first so the order is stable.
 */
export function sortLeads(
  leads: Lead[],
  key: LeadSortKey,
  dir: LeadSortDir,
  stageOrder: LeadStage[],
): Lead[] {
  const sign = dir === "asc" ? 1 : -1;
  return [...leads].sort((a, b) => {
    const av = sortValue(a, key, stageOrder);
    const bv = sortValue(b, key, stageOrder);
    if (av !== bv) {
      if (av === null) return 1;
      if (bv === null) return -1;
      return (av - bv) * sign;
    }
    return b.created_at.localeCompare(a.created_at);
  });
}
