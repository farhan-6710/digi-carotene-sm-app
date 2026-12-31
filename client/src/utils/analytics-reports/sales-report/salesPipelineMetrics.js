import {
  HOUR_MS,
  SALES_FUNNEL_STAGES,
  UNSPECIFIED_LOST_REASON,
} from "@/constants/analytics-reports/sales-report/salesReport";
import { DAY_MS } from "@/constants/shared/time";
import { sumDealValues } from "@/utils/leads/leadTotals";
import {
  isInPeriod,
  medianOrNull,
  previousPeriod,
  reachedStage,
} from "@/utils/analytics-reports/sales-report/salesPeriod";

// When each lead moved to `stage` in the period, by lead id. Only leads that are still there count, as on the Leads page
function getMoves(history, leads, stage, period) {
  const ids = new Set(leads.filter((lead) => lead.stage === stage).map((lead) => lead.id));
  const moves = history.filter((c) => c.to_stage === stage && ids.has(c.lead_id) && isInPeriod(c.changed_at, period));
  return new Map(moves.map((c) => [c.lead_id, c.changed_at]));
}

// The six numbers at the top of the sales report. Null means there is nothing to count from
export function buildSalesKpis(leads, history, period) {
  const created = leads.filter((lead) => isInPeriod(lead.created_at, period));
  const wonAt = getMoves(history, leads, "won", period);
  const won = wonAt.size;
  const lost = getMoves(history, leads, "lost", period).size;
  const wonLeads = leads.filter((lead) => wonAt.has(lead.id));
  const speeds = created
    .filter((lead) => lead.first_contacted_at)
    .map((lead) => Math.max(0, Date.parse(lead.first_contacted_at ?? "") - Date.parse(lead.created_at)) / HOUR_MS);
  const cycles = wonLeads.map(
    (lead) => Math.max(0, Date.parse(wonAt.get(lead.id) ?? "") - Date.parse(lead.created_at)) / DAY_MS,
  );

  return {
    newLeads: created.length,
    previousNewLeads: period
      ? leads.filter((lead) => isInPeriod(lead.created_at, previousPeriod(period))).length
      : null,
    won,
    lost,
    winRate: won + lost > 0 ? won / (won + lost) : null,
    wonValue: sumDealValues(wonLeads),
    speedToLeadHours: medianOrNull(speeds),
    salesCycleDays: medianOrNull(cycles),
  };
}

// How many percent of the leads of the step before did not get to this one
function getDropPct(previousCount, count) {
  if (previousCount === 0) return 0;
  return ((previousCount - count) / previousCount) * 100;
}

// Leads created in the period that ever reached each funnel step. The first step has no drop
export function buildSalesFunnel(cohort, historyByLead) {
  const countReached = (stage) => cohort.filter((lead) => reachedStage(lead, stage, historyByLead)).length;

  return SALES_FUNNEL_STAGES.map((stage, index, stages) => {
    const count = countReached(stage);
    if (index === 0) return { stage, count, dropPct: null };
    return { stage, count, dropPct: getDropPct(countReached(stages[index - 1]), count) };
  });
}

// Per source, for leads created in the period. Sorted by won retainer value, then one-time value
export function buildSourcePerformance(cohort, historyByLead) {
  const bySource = new Map();
  for (const lead of cohort) bySource.set(lead.source, [...(bySource.get(lead.source) ?? []), lead]);

  return [...bySource.entries()]
    .map(([source, rows]) => {
      const won = rows.filter((lead) => lead.stage === "won");
      const lost = rows.filter((lead) => lead.stage === "lost").length;
      return {
        source,
        leads: rows.length,
        qualified: rows.filter((lead) => reachedStage(lead, "qualified", historyByLead)).length,
        won: won.length,
        winRate: won.length + lost > 0 ? won.length / (won.length + lost) : null,
        wonValue: sumDealValues(won),
      };
    })
    .sort((a, b) => b.wonValue.monthly - a.wonValue.monthly || b.wonValue.oneTime - a.wonValue.oneTime || b.leads - a.leads);
}

// Lost reasons of leads lost in the period (and still Lost)
export function buildLostReasons(leads, history, period) {
  const lostAt = getMoves(history, leads, "lost", period);
  const counts = new Map();
  for (const lead of leads) {
    if (!lostAt.has(lead.id)) continue;
    const reason = lead.lost_reason ?? UNSPECIFIED_LOST_REASON;
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  }
  return [...counts.entries()].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count);
}
