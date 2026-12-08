import type {
  SalesActivityRow,
  SalesDashboardData,
  SalesFilters,
  SalesFollowUpHealth,
  SalesLeadRow,
  SalesRepRow,
} from "@/features/analytics/types/sales";
import { scopeLeads } from "@/features/analytics/utils/salesPeriodUtils";
import { istDateString } from "@/features/crm/utils/istDateUtils";
import { isClosedStage } from "@/features/crm/utils/leadStageUtils";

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

/** Activities on leads matching the Source filter, done by owners matching the Owner filter. */
export function scopeActivities(data: SalesDashboardData, filters: SalesFilters): SalesActivityRow[] {
  const sourceOk = new Set(scopeLeads(data.leads, { ownerIds: [], sources: filters.sources }).map((l) => l.id));
  return data.activities.filter(
    (row) =>
      sourceOk.has(row.lead_id) &&
      (filters.ownerIds.length === 0 || (row.owner_id !== null && filters.ownerIds.includes(row.owner_id))),
  );
}
