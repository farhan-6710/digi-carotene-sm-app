import { websiteSourceDetailLabel } from "@/constants/crm/websiteSourceDetails";
import { formatIstDate } from "@/utils/crm/leadListFormatUtils";

// The rows of the Details card: { label, value }. The top card and Deal show the rest. Empty rows are dropped
export function buildLeadDetails(lead, label) {
  const rows = [
    { label: "Services", value: lead.service_interest.map((key) => label("service", key)).join(", ") },
    { label: "Source", value: label("source", lead.source) },
    { label: "Website form", value: websiteSourceDetailLabel(lead.source_detail) },
    { label: "Form page", value: lead.source_url },
    { label: "Campaign", value: lead.campaign },
    { label: "Industry", value: label("industry", lead.industry) },
    { label: "Tags", value: lead.tags.join(", ") },
    { label: "Lost note", value: lead.lost_note },
    { label: "Added", value: formatIstDate(lead.created_at) },
  ];
  return rows.filter((row) => row.value);
}

// Key fields that are still blank, so the team knows what to ask for next
export function missingLeadFields(lead, label) {
  const checks = [
    { label: "Phone", value: lead.phone },
    { label: "Email", value: lead.email },
    { label: "Company", value: lead.company },
    { label: "City", value: label("city", lead.city) },
    { label: "Website", value: lead.website },
    { label: "Services", value: lead.service_interest.length > 0 },
    { label: "Source", value: label("source", lead.source) },
    { label: "Industry", value: label("industry", lead.industry) },
  ];
  return checks.filter((row) => !row.value).map((row) => row.label);
}
