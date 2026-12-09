import { BOARD_HIDDEN_STAGES } from "@/features/crm/constants/leadStages";
import type { Lead, LeadStage, DealTotals } from "@/features/crm/types/types";
import type { StageConfigItem } from "@/features/crm/types/settingsTypes";

/** Board columns: visible stages in admin order; Lost/Junk only with "Show closed". */
export function boardStages(stages: StageConfigItem[], showClosed: boolean): StageConfigItem[] {
  return stages.filter((stage) =>
    BOARD_HIDDEN_STAGES.includes(stage.key) ? showClosed : stage.visible,
  );
}

export function groupLeadsByStage(leads: Lead[]): Map<LeadStage, Lead[]> {
  const groups = new Map<LeadStage, Lead[]>();
  for (const lead of leads) {
    const list = groups.get(lead.stage) ?? [];
    list.push(lead);
    groups.set(lead.stage, list);
  }
  return groups;
}

/** Retainer amounts (per month) and one-time project totals, summed apart because they are not comparable. */
export function sumDealValues(leads: Pick<Lead, "expected_value_monthly" | "deal_type">[]): DealTotals {
  return leads.reduce<DealTotals>((totals, lead) => {
    const amount = Number(lead.expected_value_monthly ?? 0);
    return lead.deal_type === "one_time"
      ? { ...totals, oneTime: totals.oneTime + amount }
      : { ...totals, monthly: totals.monthly + amount };
  }, { monthly: 0, oneTime: 0 });
}
