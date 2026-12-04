import {
  DAY_MS,
  HOUR_MS,
  SALES_FUNNEL_STAGES,
  UNSPECIFIED_LOST_REASON,
} from "@/features/analytics/constants/salesDashboard";
import type {
  SalesActivityRow,
  SalesDashboardData,
  SalesDashboardMetrics,
  SalesFilters,
  SalesFollowUpHealth,
  SalesFunnelStep,
  SalesKpis,
  SalesLeadRow,
  SalesLostReasonRow,
  SalesPeriod,
  SalesRepRow,
  SalesSourceRow,
  SalesStageChange,
} from "@/features/analytics/types/types";
import {
  groupHistoryByLead,
  isInPeriod,
  median,
  previousPeriod,
  reachedStage,
  scopeLeads,
} from "@/features/analytics/utils/salesPeriodUtils";
import type { LeadStage } from "@/features/crm/types/types";
import { istDateString } from "@/features/crm/utils/istDateUtils";
import { isClosedStage } from "@/features/crm/utils/leadStageUtils";

type HistoryMap = Map<string, SalesStageChange[]>;

/** Stage-history rows moving a scoped lead into `stage` during the period. */
export function changesInPeriod(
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
    wonValue: wonLeads.reduce((sum, lead) => sum + Number(lead.expected_value_monthly ?? 0), 0),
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

/** Per source, for leads created in the period. Sorted by won value. */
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
        wonValue: won.reduce((sum, lead) => sum + Number(lead.expected_value_monthly ?? 0), 0),
      };
    })
    .sort((a, b) => b.wonValue - a.wonValue || b.leads - a.leads);
}

/** Work logged per owner in the period, plus their current open book. */
export function buildRepActivity(
  ownerIds: string[],
  leads: SalesLeadRow[],
  activities: SalesActivityRow[],
  now: Date,
): SalesRepRow[] {
  return ownerIds.map((ownerId) => {
    const mine = activities.filter((row) => row.owner_id === ownerId);
    const open = leads.filter((lead) => lead.owner_id === ownerId && !isClosedStage(lead.stage));
    const count = (kind: SalesActivityRow["kind"]) => mine.filter((row) => row.kind === kind).length;
    return {
      ownerId,
      calls: count("call"),
      meetings: count("meeting"),
      notes: count("note"),
      followUpsDone: count("follow_up"),
      leadsOwned: open.length,
      overdue: open.filter((lead) => lead.next_follow_up_at && Date.parse(lead.next_follow_up_at) < now.getTime()).length,
    };
  });
}

/** Open leads right now: overdue, due later today (IST), and with no next step. */
export function buildFollowUpHealth(leads: SalesLeadRow[], now: Date): SalesFollowUpHealth {
  const open = leads.filter((lead) => !isClosedStage(lead.stage));
  const today = istDateString(now);
  const due = (lead: SalesLeadRow) => (lead.next_follow_up_at ? new Date(lead.next_follow_up_at) : null);
  return {
    overdue: open.filter((lead) => (due(lead)?.getTime() ?? Infinity) < now.getTime()).length,
    dueToday: open.filter((lead) => {
      const at = due(lead);
      return at !== null && at.getTime() >= now.getTime() && istDateString(at) === today;
    }).length,
    noNextStep: open.filter((lead) => due(lead) === null).length,
  };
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

/** Activities on leads matching the Source filter, done by owners matching the Owner filter. */
export function scopeActivities(data: SalesDashboardData, filters: SalesFilters): SalesActivityRow[] {
  const sourceOk = new Set(scopeLeads(data.leads, { ownerIds: [], sources: filters.sources }).map((l) => l.id));
  return data.activities.filter(
    (row) =>
      sourceOk.has(row.lead_id) &&
      (filters.ownerIds.length === 0 || (row.owner_id !== null && filters.ownerIds.includes(row.owner_id))),
  );
}

export function buildSalesMetrics(
  data: SalesDashboardData,
  filters: SalesFilters,
  period: SalesPeriod,
  ownerIds: string[],
  now: Date = new Date(),
): SalesDashboardMetrics {
  const leads = scopeLeads(data.leads, filters);
  const cohort = leads.filter((lead) => isInPeriod(lead.created_at, period));
  const historyByLead = groupHistoryByLead(data.history);
  return {
    kpis: buildSalesKpis(leads, data.history, period),
    funnel: buildSalesFunnel(cohort, historyByLead),
    sources: buildSourcePerformance(cohort, historyByLead),
    reps: buildRepActivity(ownerIds, leads, scopeActivities(data, filters), now),
    health: buildFollowUpHealth(leads, now),
    lostReasons: buildLostReasons(leads, data.history, period),
  };
}
