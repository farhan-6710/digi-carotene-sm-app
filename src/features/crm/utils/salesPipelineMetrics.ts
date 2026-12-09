import {
  DAY_MS,
  HOUR_MS,
  SALES_FUNNEL_STAGES,
  UNSPECIFIED_LOST_REASON,
} from "@/features/crm/constants/salesDashboard";
import { sumDealValues } from "@/features/crm/utils/leadBoardUtils";
import type {
  SalesFunnelStep,
  SalesKpis,
  SalesLeadRow,
  SalesLostReasonRow,
  SalesPeriod,
  SalesSourceRow,
  SalesStageChange,
} from "@/features/crm/types/sales";
import {
  isInPeriod,
  median,
  previousPeriod,
  reachedStage,
} from "@/features/crm/utils/salesPeriodUtils";
import type { LeadStage } from "@/features/crm/types/types";

type HistoryMap = Map<string, SalesStageChange[]>;

/** Stage-history rows moving a scoped lead into `stage` during the period. */
function changesInPeriod(
  history: SalesStageChange[],
  leads: SalesLeadRow[],
  stage: LeadStage,
  period: SalesPeriod,
): SalesStageChange[] {
  const ids = new Set(leads.map((lead) => lead.id));
  return history.filter((c) => c.to_stage === stage && ids.has(c.lead_id) && isInPeriod(c.changed_at, period));
}

export function buildSalesKpis(leads: SalesLeadRow[], history: SalesStageChange[], period: SalesPeriod): SalesKpis {
  const created = leads.filter((lead) => isInPeriod(lead.created_at, period));
  const wonRows = changesInPeriod(history, leads, "won", period);
  const lost = changesInPeriod(history, leads, "lost", period).length;
  const wonAt = new Map(wonRows.map((row) => [row.lead_id, row.changed_at]));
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
    won: wonRows.length,
    lost,
    winRate: wonRows.length + lost > 0 ? wonRows.length / (wonRows.length + lost) : null,
    wonValue: sumDealValues(wonLeads),
    speedToLeadHours: median(speeds),
    salesCycleDays: median(cycles),
  };
}

/** Leads created in the period that ever reached each funnel step. */
export function buildSalesFunnel(cohort: SalesLeadRow[], historyByLead: HistoryMap): SalesFunnelStep[] {
  return SALES_FUNNEL_STAGES.map((stage, index, stages) => {
    const count = cohort.filter((lead) => reachedStage(lead, stage, historyByLead)).length;
    const previous = index === 0 ? null : cohort.filter((l) => reachedStage(l, stages[index - 1], historyByLead)).length;
    const dropPct = previous === null ? null : previous === 0 ? 0 : ((previous - count) / previous) * 100;
    return { stage, count, dropPct };
  });
}

/** Per source, for leads created in the period. Sorted by won retainer value, then one-time value. */
export function buildSourcePerformance(cohort: SalesLeadRow[], historyByLead: HistoryMap): SalesSourceRow[] {
  const bySource = new Map<string | null, SalesLeadRow[]>();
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

/** Lost reasons of leads lost in the period (and still Lost). */
export function buildLostReasons(leads: SalesLeadRow[], history: SalesStageChange[], period: SalesPeriod): SalesLostReasonRow[] {
  const lostIds = new Set(changesInPeriod(history, leads, "lost", period).map((c) => c.lead_id));
  const counts = new Map<string, number>();
  for (const lead of leads) {
    if (!lostIds.has(lead.id) || lead.stage !== "lost") continue;
    const reason = lead.lost_reason ?? UNSPECIFIED_LOST_REASON;
    counts.set(reason, (counts.get(reason) ?? 0) + 1);
  }
  return [...counts.entries()].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count);
}
