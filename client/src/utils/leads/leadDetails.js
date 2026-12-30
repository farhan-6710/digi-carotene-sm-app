import { formatIstDate } from "@/utils/leads/leadFormats";

// Website form or popup a lead came from (`leads.source_detail`, migration 129). Keys match the check constraint and
// `submit_website_lead`; add both together
const WEBSITE_SOURCE_DETAIL_LABELS = {
  website_contact_page: "Contact page form",
  website_contact_popup: "Contact popup",
  website_enquiry_popup: "Enquiry popup",
  website_growth_audit_page: "Growth audit page form",
  website_growth_audit_popup: "Growth audit popup",
  website_quote_form: "Website quote form (landing page)",
  website_quote_popup: "Website quote popup (landing page)",
};

// Label for a stored key; unknown keys show as stored
function websiteSourceDetailLabel(key) {
  if (!key) return null;
  return WEBSITE_SOURCE_DETAIL_LABELS[key] ?? key;
}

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
