import {
  buildFollowUpHealth,
  buildRepActivity,
  scopeActivities,
} from "@/utils/crm/salesActivityMetrics";
import {
  buildLostReasons,
  buildSalesFunnel,
  buildSalesKpis,
  buildSourcePerformance,
} from "@/utils/analytics-reports/sales-report/salesPipelineMetrics";
import {
  groupHistoryByLead,
  isInPeriod,
  scopeLeads,
} from "@/utils/analytics-reports/sales-report/salesPeriod";

// All numbers of the CRM overview, for the chosen owners, sources and period
export function buildSalesMetrics(data, filters, period, ownerIds, now = new Date()) {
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
