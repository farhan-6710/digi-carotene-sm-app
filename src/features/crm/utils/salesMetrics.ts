import type {
  SalesDashboardData,
  SalesDashboardMetrics,
  SalesFilters,
  SalesPeriod,
} from "@/features/analytics/types/sales";
import {
  buildFollowUpHealth,
  buildRepActivity,
  scopeActivities,
} from "@/features/analytics/utils/salesActivityMetrics";
import {
  buildLostReasons,
  buildSalesFunnel,
  buildSalesKpis,
  buildSourcePerformance,
} from "@/features/analytics/utils/salesPipelineMetrics";
import {
  groupHistoryByLead,
  isInPeriod,
  scopeLeads,
} from "@/features/analytics/utils/salesPeriodUtils";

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
