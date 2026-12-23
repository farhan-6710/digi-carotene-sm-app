import { LEAD_COLUMN_LABELS } from "@/constants/crm/leadColumns";
import { formatIstDate, formatIstDateTime, formatDealValue } from "@/utils/crm/leadListFormatUtils";
import { maskPhone } from "@/utils/crm/leadPhoneUtils";

// Lead id → stage → most recent time the lead entered that stage
export function stageDatesByLead(history) {
  const result = new Map();
  for (const row of history) {
    const dates = result.get(row.lead_id) ?? new Map();
    const current = dates.get(row.to_stage);
    if (!current || row.changed_at > current) dates.set(row.to_stage, row.changed_at);
    result.set(row.lead_id, dates);
  }
  return result;
}

// A date and time for the file, with a normal space instead of the one that never breaks on the screen
const dateTimeForFile = (iso) => formatIstDateTime(iso).replace("\u00a0", " ");

function cellValue(lead, column, labels, mask) {
  switch (column) {
    case "name": return lead.name;
    case "company": return lead.company ?? "";
    case "website": return lead.website ?? "";
    case "deal_value": return formatDealValue(lead);
    case "phone": return mask ? maskPhone(lead.phone) : (lead.phone ?? "");
    case "email": return lead.email ?? "";
    case "stage": return labels.stageLabel(lead.stage);
    case "owner": return lead.owner?.member_name ?? "";
    case "next_follow_up": return dateTimeForFile(lead.next_follow_up_at);
    case "last_activity": return dateTimeForFile(lead.last_activity_at);
    case "source": return labels.picklistLabel("source", lead.source);
    case "industry": return labels.picklistLabel("industry", lead.industry);
    case "created": return formatIstDate(lead.created_at);
  }
}

// Header + one row per lead: the given columns, then "Entered <stage>" dates (spec E5-S5)
export function buildLeadExportRows(leads, columns, labels, stageDates, maskPhones) {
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
