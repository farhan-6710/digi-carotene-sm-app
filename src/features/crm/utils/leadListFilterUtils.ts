import { OWNER_ME } from "@/features/crm/constants/leadList";
import type { Lead } from "@/features/crm/types/types";
import type { LeadDatePreset, LeadFollowUpFilter, LeadListFilters } from "@/features/crm/types/leadListTypes";
import { isClosedStage } from "@/features/crm/utils/leadStageUtils";
import { matchesListingSearch } from "@/shared/utils/listingSearch";

const DAY_MS = 86_400_000;
/** IST is UTC+05:30 all year (no daylight saving). */
const IST_OFFSET_MS = 330 * 60_000;

/** Start of an IST calendar day, `addDays` from today. */
export function istDayStart(now: Date, addDays = 0): Date {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const utcMidnight = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + addDays);
  return new Date(utcMidnight - IST_OFFSET_MS);
}

/** Earliest instant included by a date preset (IST calendar); null = no limit. */
export function datePresetStart(preset: LeadDatePreset, now: Date): Date | null {
  if (preset === "all") return null;
  if (preset === "last_30_days") return new Date(now.getTime() - 30 * DAY_MS);
  if (preset === "today") return istDayStart(now);
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  if (preset === "this_week") {
    const daysSinceMonday = (ist.getUTCDay() + 6) % 7;
    return istDayStart(now, -daysSinceMonday);
  }
  return istDayStart(now, 1 - ist.getUTCDate());
}

function inPreset(iso: string | null, preset: LeadDatePreset, now: Date): boolean {
  const start = datePresetStart(preset, now);
  if (!start) return true;
  return iso !== null && new Date(iso).getTime() >= start.getTime();
}

function matchesFollowUp(lead: Lead, filter: LeadFollowUpFilter, now: Date): boolean {
  if (filter === "all") return true;
  const next = lead.next_follow_up_at ? new Date(lead.next_follow_up_at).getTime() : null;
  const open = !isClosedStage(lead.stage);
  if (filter === "none") return open && next === null;
  if (next === null) return false;
  if (filter === "overdue") return open && next < now.getTime();
  if (filter === "upcoming") return next >= now.getTime();
  return next >= istDayStart(now).getTime() && next < istDayStart(now, 1).getTime();
}

function anyOf(selected: string[], value: string | null): boolean {
  return selected.length === 0 || (value !== null && selected.includes(value));
}

/** Pure filter for the leads list and board. `meId` resolves the "me" owner token. */
export function filterLeads(
  leads: Lead[],
  filters: LeadListFilters,
  meId: string | null,
  now: Date = new Date(),
): Lead[] {
  const owners = filters.owners.map((id) => (id === OWNER_ME ? meId ?? "" : id));
  return leads.filter(
    (lead) =>
      anyOf(filters.stages, lead.stage) &&
      anyOf(owners, lead.owner_id) &&
      anyOf(filters.sources, lead.source) &&
      anyOf(filters.industries, lead.industry) &&
      (filters.services.length === 0 ||
        lead.service_interest.some((key) => filters.services.includes(key))) &&
      inPreset(lead.created_at, filters.created, now) &&
      inPreset(lead.stage_changed_at, filters.moved, now) &&
      matchesFollowUp(lead, filters.followUp, now) &&
      matchesListingSearch(filters.q, [
        lead.name,
        lead.company,
        lead.email,
        lead.phone,
        lead.phone_e164,
        lead.city,
        lead.campaign,
        lead.owner?.member_name,
        lead.tags.join(" "),
      ]),
  );
}
