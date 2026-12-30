import { SALES_FUNNEL_STAGES } from "@/constants/analytics-reports/sales-report/salesReport";

// True when `iso` falls inside the period (always true for "All")
export function isInPeriod(iso, period) {
  if (!iso) return false;
  if (!period) return true;
  const time = new Date(iso).getTime();
  return time >= period.from.getTime() && time <= period.to.getTime();
}

// Same-length window ending just before the period starts
export function previousPeriod(period) {
  const length = period.to.getTime() - period.from.getTime();
  const to = new Date(period.from.getTime() - 1);
  return { from: new Date(to.getTime() - length), to };
}

// Null without values, so the report shows "—" and never 0
export function medianOrNull(values) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function matches(selected, value) {
  return selected.length === 0 || (value !== null && selected.includes(value));
}

// Only the leads that match the owner and source filters
export function scopeLeads(leads, filters) {
  return leads.filter(
    (lead) => matches(filters.ownerIds, lead.owner_id) && matches(filters.sources, lead.source),
  );
}

export function groupHistoryByLead(history) {
  const byLead = new Map();
  for (const change of history) {
    byLead.set(change.lead_id, [...(byLead.get(change.lead_id) ?? []), change]);
  }
  return byLead;
}

// Furthest funnel step a lead ever reached (history + current stage). Reaching a later step counts as passing the
// earlier ones (leads may skip stages)
function furthestFunnelIndex(lead, historyByLead) {
  const stages = [lead.stage, ...(historyByLead.get(lead.id) ?? []).map((c) => c.to_stage)];
  return Math.max(0, ...stages.map((stage) => SALES_FUNNEL_STAGES.indexOf(stage)));
}

// Says if a lead ever got as far as this stage
export function reachedStage(lead, stage, historyByLead) {
  return furthestFunnelIndex(lead, historyByLead) >= SALES_FUNNEL_STAGES.indexOf(stage);
}
