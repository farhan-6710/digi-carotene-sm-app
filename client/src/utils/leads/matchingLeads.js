import { LEAD_NO_SOURCE, OWNER_ME } from "@/constants/leads/leadList";
import { readLeadDateRange } from "@/utils/leads/leadDateFilter";
import { isClosedStage } from "@/utils/leads/leadStageRules";
import { isInPeriod } from "@/utils/analytics-reports/sales-report/salesPeriod";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const DAY_MS = 86_400_000;
// IST is UTC+05:30 all year (no daylight saving)
const IST_OFFSET_MS = 330 * 60_000;

// Start of an IST calendar day, `addDays` from today
export function istDayStart(now, addDays = 0) {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const utcMidnight = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + addDays);
  return new Date(utcMidnight - IST_OFFSET_MS);
}

// Earliest instant included by a date preset (IST calendar); null = no limit
export function datePresetStart(preset, now) {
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

function matchesDate(iso, filter, now) {
  const range = readLeadDateRange(filter);
  if (range) return isInPeriod(iso, range);
  const start = datePresetStart(filter, now);
  if (!start) return true;
  return iso !== null && new Date(iso).getTime() >= start.getTime();
}

function matchesFollowUp(lead, filter, now) {
  if (filter === "all") return true;
  const next = lead.next_follow_up_at ? new Date(lead.next_follow_up_at).getTime() : null;
  const open = !isClosedStage(lead.stage);
  if (filter === "none") return open && next === null;
  if (next === null) return false;
  if (filter === "overdue") return open && next < now.getTime();
  if (filter === "upcoming") return next >= now.getTime();
  return next >= istDayStart(now).getTime() && next < istDayStart(now, 1).getTime();
}

function anyOf(selected, value) {
  return selected.length === 0 || (value !== null && selected.includes(value));
}

// Pure filter for the leads list and board. `meId` resolves the "me" owner token
export function filterLeads(leads, filters, meId, now = new Date()) {
  const owners = filters.owners.map((id) => (id === OWNER_ME ? meId ?? "" : id));
  return leads.filter(
    (lead) =>
      anyOf(filters.stages, lead.stage) &&
      anyOf(owners, lead.owner_id) &&
      anyOf(filters.sources, lead.source ?? LEAD_NO_SOURCE) &&
      anyOf(filters.industries, lead.industry) &&
      (filters.services.length === 0 ||
        lead.service_interest.some((key) => filters.services.includes(key))) &&
      matchesDate(lead.created_at, filters.created, now) &&
      matchesDate(lead.stage_changed_at, filters.moved, now) &&
      matchesFollowUp(lead, filters.followUp, now) &&
      matchesTableSearch(filters.q, [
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
