import { LEAD_STATUS_STAGES } from "@/features/crm/constants/leadStatusChips";
import type { LeadStatusChip } from "@/features/crm/types/summaryComponents";
import type { StageConfigItem } from "@/features/crm/types/settingsTypes";
import type { DealTotals, Lead, LeadStage } from "@/features/crm/types/types";
import { sumDealValues } from "@/features/crm/utils/leadBoardUtils";
import { datePresetStart } from "@/features/crm/utils/leadListFilterUtils";

export function leadsInStages(leads: Lead[], stages: LeadStage[]): Lead[] {
  return leads.filter((lead) => stages.includes(lead.stage));
}

/** Which status chip matches the current stage filter; null for a custom selection. */
export function statusChipFor(stages: LeadStage[]): LeadStatusChip | null {
  const wanted = [...stages].sort().join();
  const match = Object.entries(LEAD_STATUS_STAGES).find(([, list]) => [...list].sort().join() === wanted);
  return (match?.[0] as LeadStatusChip | undefined) ?? null;
}

export function wonThisMonth(leads: Lead[], now: Date = new Date()): Lead[] {
  const start = datePresetStart("this_month", now)?.getTime() ?? 0;
  return leads.filter((lead) => lead.stage === "won" && new Date(lead.stage_changed_at).getTime() >= start);
}

/** Deal values × each stage's win %, retainers and one-time projects kept apart. */
function weightedValue(leads: Lead[], stages: StageConfigItem[]): DealTotals {
  const probability = new Map(stages.map((stage) => [stage.key, stage.probability]));
  const weighted = leads.map((lead) => ({
    deal_type: lead.deal_type,
    expected_value_monthly: ((lead.expected_value_monthly ?? 0) * (probability.get(lead.stage) ?? 0)) / 100,
  }));
  const totals = sumDealValues(weighted);
  return { monthly: Math.round(totals.monthly), oneTime: Math.round(totals.oneTime) };
}

export function pipelineTotals(leads: Lead[], stages: StageConfigItem[]) {
  return { count: leads.length, value: sumDealValues(leads), weighted: weightedValue(leads, stages) };
}

/** Weighted value as a share of the full value (both kinds of deal added), 0–100. */
export function weightedPercent(value: DealTotals, weighted: DealTotals): number {
  const total = value.monthly + value.oneTime;
  return total ? ((weighted.monthly + weighted.oneTime) / total) * 100 : 0;
}
