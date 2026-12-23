import { LEAD_STATUS_STAGES } from "@/constants/crm/leadStages";
import { sumDealValues } from "@/utils/crm/leadBoardUtils";
import { datePresetStart } from "@/utils/crm/leadListFilterUtils";

export function leadsInStages(leads, stages) {
  return leads.filter((lead) => stages.includes(lead.stage));
}

// Which status chip matches the current stage filter; null for a custom selection
export function statusChipFor(stages) {
  const wanted = [...stages].sort().join();
  const match = Object.entries(LEAD_STATUS_STAGES).find(([, list]) => [...list].sort().join() === wanted);
  return match?.[0] ?? null;
}

// The leads that were won this month, in India time
export function wonThisMonth(leads, now = new Date()) {
  const start = datePresetStart("this_month", now)?.getTime() ?? 0;
  return leads.filter((lead) => lead.stage === "won" && new Date(lead.stage_changed_at).getTime() >= start);
}

// Deal values × each stage's win %, retainers and one-time projects kept apart
function weightedValue(leads, stages) {
  const probability = new Map(stages.map((stage) => [stage.key, stage.probability]));
  const weighted = leads.map((lead) => ({
    deal_type: lead.deal_type,
    expected_value_monthly: ((lead.expected_value_monthly ?? 0) * (probability.get(lead.stage) ?? 0)) / 100,
  }));
  const totals = sumDealValues(weighted);
  return { monthly: Math.round(totals.monthly), oneTime: Math.round(totals.oneTime) };
}

// How many leads there are, what they are worth, and that worth times the win chance
export function pipelineTotals(leads, stages) {
  return { count: leads.length, value: sumDealValues(leads), weighted: weightedValue(leads, stages) };
}

// Weighted value as a share of the full value (both kinds of deal added), 0–100
export function weightedPercent(value, weighted) {
  const total = value.monthly + value.oneTime;
  return total ? ((weighted.monthly + weighted.oneTime) / total) * 100 : 0;
}
