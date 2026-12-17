/**
 * Website form or popup a lead came from (`leads.source_detail`, migration 129).
 * Keys match the check constraint and `submit_website_lead`; add both together.
 */
export const WEBSITE_SOURCE_DETAIL_LABELS: Record<string, string> = {
  website_contact_page: "Contact page form",
  website_contact_popup: "Contact popup",
  website_enquiry_popup: "Enquiry popup",
  website_growth_audit_page: "Growth audit page form",
  website_growth_audit_popup: "Growth audit popup",
  website_quote_form: "Website quote form (landing page)",
  website_quote_popup: "Website quote popup (landing page)",
};

/** Label for a stored key; unknown keys show as stored. */
export function websiteSourceDetailLabel(key: string | null): string | null {
  if (!key) return null;
  return WEBSITE_SOURCE_DETAIL_LABELS[key] ?? key;
}
