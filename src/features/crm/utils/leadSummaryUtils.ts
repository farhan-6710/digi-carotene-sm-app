import { LEAD_STATUS_STAGES } from "@/features/crm/constants/leadStatusChips";
import type { LeadStatusChip } from "@/features/crm/types/summaryComponents";
import type { StageConfigItem } from "@/features/crm/types/settingsTypes";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import { sumExpectedValue } from "@/features/crm/utils/leadBoardUtils";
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

/** Expected monthly value × each stage's win %. */
function weightedValue(leads: Lead[], stages: StageConfigItem[]): number {
  const probability = new Map(stages.map((stage) => [stage.key, stage.probability]));
  return Math.round(
    leads.reduce(
      (total, lead) => total + ((lead.expected_value_monthly ?? 0) * (probability.get(lead.stage) ?? 0)) / 100,
      0,
    ),
  );
}

export function pipelineTotals(leads: Lead[], stages: StageConfigItem[]) {
  return { count: leads.length, value: sumExpectedValue(leads), weighted: weightedValue(leads, stages) };
}
