import type { Lead } from "@/features/crm/types/types";
import { isOpenStage } from "@/features/crm/utils/leadStageUtils";

const DAY_MS = 86_400_000;

export function noNextStep(leads: Lead[]): Lead[] {
  return leads.filter((lead) => isOpenStage(lead.stage) && !lead.next_follow_up_at);
}

/** Open leads with nothing logged for `coldAfterDays` days. */
export function goingCold(leads: Lead[], coldAfterDays: number, now: Date = new Date()): Lead[] {
  const cutoff = now.getTime() - coldAfterDays * DAY_MS;
  return leads.filter(
    (lead) => isOpenStage(lead.stage) && new Date(lead.last_activity_at ?? lead.created_at).getTime() < cutoff,
  );
}

export function recentlyActive(leads: Lead[], limit: number): Lead[] {
  return leads
    .filter((lead) => lead.last_activity_at !== null)
    .sort((a, b) => (b.last_activity_at ?? "").localeCompare(a.last_activity_at ?? ""))
    .slice(0, limit);
}
