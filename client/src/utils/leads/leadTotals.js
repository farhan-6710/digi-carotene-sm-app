import { LEAD_STATUS_STAGES } from "@/constants/leads/leadStages";
import { datePresetStart } from "@/utils/leads/leadDateFilter";
import { formatDealTotals } from "@/utils/leads/leadFormats";
import { formatInr } from "@/utils/shared/formatInr";

// Retainer amounts (per month) and one-time project totals, summed apart because they are not comparable
export function sumDealValues(leads) {
  return leads.reduce((totals, lead) => {
    const amount = Number(lead.expected_value_monthly ?? 0);
    return lead.deal_type === "one_time"
      ? { ...totals, oneTime: totals.oneTime + amount }
      : { ...totals, monthly: totals.monthly + amount };
  }, { monthly: 0, oneTime: 0 });
}

export function leadsInStages(leads, stages) {
  return leads.filter((lead) => stages.includes(lead.stage));
}

// Which group of stages the stage filter holds: "active", "won", "lost" or "all". null for another choice
export function stageGroupOf(stages) {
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

// The value and the text of a number card for leads: { value, description }. The big number is the monthly value.
// One-time deals stand next to it, because the two can't be added up
export function dealTotalsCard(value) {
  if (value.monthly === 0 && value.oneTime > 0) return { value: formatInr(value.oneTime), description: "one-time" };
  const oneTime = value.oneTime > 0 ? ` + ${formatDealTotals({ monthly: 0, oneTime: value.oneTime })}` : "";
  return { value: formatInr(value.monthly), description: `a month${oneTime}` };
}
