import type { LeadDetailSection, LeadInfoRow, PicklistLabel } from "@/features/crm/types/leadDetailComponents";
import { websiteSourceDetailLabel } from "@/features/crm/constants/websiteSourceDetails";
import type { Lead } from "@/features/crm/types/types";
import { formatIstDate } from "@/features/crm/utils/leadListFormatUtils";

const hasValue = (row: LeadInfoRow) => Boolean(row.value) || Boolean(row.list?.length);

/**
 * Sidebar sections. Phone, email, company, city, owner and value live in the header,
 * so only the rest is listed here; empty rows are dropped (see missingLeadFields).
 */
export function buildDetailSections(lead: Lead, label: PicklistLabel): LeadDetailSection[] {
  const services = lead.service_interest.map((key) => label("service", key));
  const sections: LeadDetailSection[] = [
    {
      title: "Deal",
      rows: [
        { label: "Services", value: null, list: services },
        { label: "Source", value: label("source", lead.source) },
        { label: "Website form", value: websiteSourceDetailLabel(lead.source_detail) },
        { label: "Form page", value: lead.source_url },
        { label: "Campaign", value: lead.campaign },
        { label: "Tags", value: null, list: lead.tags },
        { label: "Lost reason", value: label("lost_reason", lead.lost_reason) },
        { label: "Lost note", value: lead.lost_note },
      ],
    },
    {
      title: "Profile",
      rows: [
        { label: "Industry", value: label("industry", lead.industry) },
        { label: "Address", value: lead.address },
        { label: "Created", value: formatIstDate(lead.created_at) },
      ],
    },
  ];
  return sections.map((section) => ({ ...section, rows: section.rows.filter(hasValue) }));
}

/** Key fields that are still blank, so the team knows what to ask for next. */
export function missingLeadFields(lead: Lead, label: PicklistLabel): string[] {
  const checks: LeadInfoRow[] = [
    { label: "Phone", value: lead.phone },
    { label: "Email", value: lead.email },
    { label: "Company", value: lead.company },
    { label: "City", value: label("city", lead.city) },
    { label: "Deal value", value: lead.expected_value_monthly === null ? null : "set" },
    { label: "Website", value: lead.website },
    { label: "Services", value: null, list: lead.service_interest },
    { label: "Source", value: label("source", lead.source) },
    { label: "Industry", value: label("industry", lead.industry) },
  ];
  return checks.filter((row) => !hasValue(row)).map((row) => row.label);
}
