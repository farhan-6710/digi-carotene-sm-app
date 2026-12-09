import { LEAD_COLUMN_LABELS } from "@/features/crm/constants/leadColumns";
import type { CrmPicklistType, StageConfigItem } from "@/features/crm/types/settingsTypes";
import type { Lead, LeadStage, LeadStageHistoryEntry } from "@/features/crm/types/types";
import type { LeadColumnId } from "@/features/crm/types/leadListTypes";
import { formatIstDate, formatIstDateTime, formatDealValue } from "@/features/crm/utils/leadListFormatUtils";
import { maskPhone } from "@/features/crm/utils/leadPhoneUtils";

type LeadExportLabels = {
  stages: StageConfigItem[];
  stageLabel: (stage: LeadStage) => string;
  picklistLabel: (type: CrmPicklistType, key: string | null | undefined) => string;
};

/** Lead id → stage → most recent time the lead entered that stage. */
export function stageDatesByLead(
  history: Pick<LeadStageHistoryEntry, "lead_id" | "to_stage" | "changed_at">[],
): Map<string, Map<LeadStage, string>> {
  const result = new Map<string, Map<LeadStage, string>>();
  for (const row of history) {
    const dates = result.get(row.lead_id) ?? new Map<LeadStage, string>();
    const current = dates.get(row.to_stage);
    if (!current || row.changed_at > current) dates.set(row.to_stage, row.changed_at);
    result.set(row.lead_id, dates);
  }
  return result;
}

function cellValue(lead: Lead, column: LeadColumnId, labels: LeadExportLabels, mask: boolean): string {
  switch (column) {
    case "name": return lead.name;
    case "company": return lead.company ?? "";
    case "website": return lead.website ?? "";
    case "deal_value": return formatDealValue(lead);
    case "phone": return mask ? maskPhone(lead.phone) : (lead.phone ?? "");
    case "email": return lead.email ?? "";
    case "stage": return labels.stageLabel(lead.stage);
    case "owner": return lead.owner?.member_name ?? "";
    case "next_follow_up": return formatIstDateTime(lead.next_follow_up_at);
    case "last_activity": return formatIstDateTime(lead.last_activity_at);
    case "source": return labels.picklistLabel("source", lead.source);
    case "industry": return labels.picklistLabel("industry", lead.industry);
    case "created": return formatIstDate(lead.created_at);
  }
}

/** Header + one row per lead: the given columns, then "Entered <stage>" dates (spec E5-S5). */
export function buildLeadExportRows(
  leads: Lead[],
  columns: LeadColumnId[],
  labels: LeadExportLabels,
  stageDates: Map<string, Map<LeadStage, string>>,
  maskPhones: boolean,
): string[][] {
  const header = [
    ...columns.map((column) => LEAD_COLUMN_LABELS[column]),
    ...labels.stages.map((stage) => `Entered ${stage.label}`),
  ];
  const rows = leads.map((lead) => {
    const dates = stageDates.get(lead.id);
    return [
      ...columns.map((column) => cellValue(lead, column, labels, maskPhones)),
      ...labels.stages.map((stage) => formatIstDate(dates?.get(stage.key))),
    ];
  });
  return [header, ...rows];
}
