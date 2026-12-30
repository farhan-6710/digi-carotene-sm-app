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
import { istDateString } from "@/utils/leads/istDate";
import { isClosedStage } from "@/utils/leads/leadStageRules";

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

// Work logged per owner in the period, plus their current open book
export function buildRepActivity(ownerIds, leads, activities, now) {
  return ownerIds.map((ownerId) => {
    const mine = activities.filter((row) => row.owner_id === ownerId);
    const open = leads.filter((lead) => lead.owner_id === ownerId && !isClosedStage(lead.stage));
    const count = (kind) => mine.filter((row) => row.kind === kind).length;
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

// Open leads right now: overdue, due later today (IST), and with no next step
export function buildFollowUpHealth(leads, now) {
  const open = leads.filter((lead) => !isClosedStage(lead.stage));
  const today = istDateString(now);
  const due = (lead) => (lead.next_follow_up_at ? new Date(lead.next_follow_up_at) : null);
  return {
    overdue: open.filter((lead) => (due(lead)?.getTime() ?? Infinity) < now.getTime()).length,
    dueToday: open.filter((lead) => {
      const at = due(lead);
      return at !== null && at.getTime() >= now.getTime() && istDateString(at) === today;
    }).length,
    noNextStep: open.filter((lead) => due(lead) === null).length,
  };
}

// Activities on leads matching the Source filter, done by owners matching the Owner filter
export function scopeActivities(data, filters) {
  const sourceOk = new Set(scopeLeads(data.leads, { ownerIds: [], sources: filters.sources }).map((l) => l.id));
  return data.activities.filter(
    (row) =>
      sourceOk.has(row.lead_id) &&
      (filters.ownerIds.length === 0 || (row.owner_id !== null && filters.ownerIds.includes(row.owner_id))),
  );
}
