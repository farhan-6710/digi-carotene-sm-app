import { LEAD_NO_SOURCE, OWNER_ME } from "@/constants/leads/leadList";
import { datePresetStart, istDayStart, readLeadDateRange } from "@/utils/leads/leadDateFilter";
import { isClosedStage } from "@/utils/leads/leadStageRules";
import { isInPeriod } from "@/utils/analytics-reports/sales-report/salesPeriod";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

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

// Pure filter for the leads list and board. `meId` is the member that the owner "me" stands for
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
      (!filters.starred || lead.stars.length > 0) &&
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

function time(iso) {
  return iso ? new Date(iso).getTime() : null;
}

function sortValue(lead, key, stageOrder) {
  if (key === "next_follow_up") return time(lead.next_follow_up_at);
  if (key === "last_activity") return time(lead.last_activity_at);
  if (key === "stage") return stageOrder.indexOf(lead.stage);
  if (key === "expected_value") return lead.expected_value_monthly;
  return time(lead.created_at);
}

// Returns a sorted copy. Empty values (no follow-up, no activity, no value) always go last. Ties fall back to newest
// created first so the order is stable
export function sortLeads(leads, key, dir, stageOrder) {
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
