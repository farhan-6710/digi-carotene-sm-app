import { SALES_FUNNEL_STAGES } from "@/features/analytics/constants/salesDashboard";
import type {
  SalesFilters,
  SalesLeadRow,
  SalesPeriod,
  SalesStageChange,
} from "@/features/analytics/types/sales";
import type { LeadStage } from "@/features/crm/types/types";

/** True when `iso` falls inside the period (always true for "All"). */
export function isInPeriod(iso: string | null, period: SalesPeriod): boolean {
  if (!iso) return false;
  if (!period) return true;
  const time = new Date(iso).getTime();
  return time >= period.from.getTime() && time <= period.to.getTime();
}

/** Same-length window ending just before the period starts. */
export function previousPeriod(period: NonNullable<SalesPeriod>): NonNullable<SalesPeriod> {
  const length = period.to.getTime() - period.from.getTime();
  const to = new Date(period.from.getTime() - 1);
  return { from: new Date(to.getTime() - length), to };
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function matches(selected: string[], value: string | null): boolean {
  return selected.length === 0 || (value !== null && selected.includes(value));
}

export function scopeLeads(leads: SalesLeadRow[], filters: SalesFilters): SalesLeadRow[] {
  return leads.filter(
    (lead) => matches(filters.ownerIds, lead.owner_id) && matches(filters.sources, lead.source),
  );
}

export function groupHistoryByLead(history: SalesStageChange[]): Map<string, SalesStageChange[]> {
  const byLead = new Map<string, SalesStageChange[]>();
  for (const change of history) {
    byLead.set(change.lead_id, [...(byLead.get(change.lead_id) ?? []), change]);
  }
  return byLead;
}

/**
 * Furthest funnel step a lead ever reached (history + current stage).
 * Reaching a later step counts as passing the earlier ones (leads may skip stages).
 */
export function furthestFunnelIndex(
  lead: SalesLeadRow,
  historyByLead: Map<string, SalesStageChange[]>,
): number {
  const stages: LeadStage[] = [lead.stage, ...(historyByLead.get(lead.id) ?? []).map((c) => c.to_stage)];
  return Math.max(0, ...stages.map((stage) => SALES_FUNNEL_STAGES.indexOf(stage)));
}

export function reachedStage(
  lead: SalesLeadRow,
  stage: LeadStage,
  historyByLead: Map<string, SalesStageChange[]>,
): boolean {
  return furthestFunnelIndex(lead, historyByLead) >= SALES_FUNNEL_STAGES.indexOf(stage);
}
