import type { LeadInfoRow, PicklistLabel } from "@/features/crm/types/leadDetailComponents";
import type { Lead } from "@/features/crm/types/types";
import { formatInr, formatIstDate } from "@/features/crm/utils/leadListFormatUtils";
import { formatPhone } from "@/features/crm/utils/leadPhoneUtils";

export function buildContactRows(lead: Lead, label: PicklistLabel): LeadInfoRow[] {
  return [
    { label: "Phone", value: formatPhone(lead.phone) },
    { label: "Email", value: lead.email },
    { label: "Company", value: lead.company },
    { label: "Industry", value: label("industry", lead.industry) },
    { label: "City", value: label("city", lead.city) },
    { label: "Address", value: lead.address },
  ];
}

/** Lost reason and note only appear once the lead has them. */
export function buildDealRows(lead: Lead, label: PicklistLabel): LeadInfoRow[] {
  const rows: LeadInfoRow[] = [
    {
      label: "Monthly value",
      value: lead.expected_value_monthly === null ? null : formatInr(lead.expected_value_monthly),
    },
    { label: "Services", value: lead.service_interest.map((key) => label("service", key)).join(", ") },
    { label: "Source", value: label("source", lead.source) },
    { label: "Campaign", value: lead.campaign },
    { label: "Tags", value: lead.tags.join(", ") },
    { label: "Created", value: formatIstDate(lead.created_at) },
  ];
  const lost = [
    { label: "Lost reason", value: label("lost_reason", lead.lost_reason) },
    { label: "Lost note", value: lead.lost_note },
  ].filter((row) => row.value);
  return [...rows, ...lost];
}
