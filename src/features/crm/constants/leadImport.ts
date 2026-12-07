import type { LeadImportDuplicateMode, LeadImportField } from "@/features/crm/types/leadImportTypes";

export const LEAD_IMPORT_MAX_ROWS = 5000;
export const LEAD_IMPORT_CHUNK_SIZE = 200;
export const LEAD_IMPORT_ACCEPT = ".csv,.xlsx";

export const LEAD_IMPORT_FIELDS: LeadImportField[] = [
  "name",
  "phone",
  "email",
  "company",
  "city",
  "source",
  "campaign",
  "industry",
  "service",
];

export const LEAD_IMPORT_FIELD_LABELS: Record<LeadImportField, string> = {
  name: "Name *",
  phone: "Phone",
  email: "Email",
  company: "Company",
  city: "City",
  source: "Source",
  campaign: "Campaign",
  industry: "Industry",
  service: "Service interest",
};

/**
 * Header names (normalised: lower case, non-letters → "_") that auto-map to a field.
 * Includes Meta Lead Ads export headers (full_name, phone_number, campaign_name, form_name…).
 */
export const LEAD_IMPORT_HEADER_ALIASES: Record<LeadImportField, string[]> = {
  name: ["full_name", "name", "lead_name", "contact_name", "customer_name"],
  phone: ["phone_number", "phone", "mobile", "mobile_number", "contact_number", "whatsapp", "whatsapp_number"],
  email: ["email", "email_address", "e_mail"],
  company: ["company", "company_name", "business", "business_name", "brand", "organisation", "organization"],
  city: ["city", "location", "town"],
  source: ["source", "lead_source"],
  campaign: ["campaign_name", "campaign", "form_name", "ad_name", "adset_name"],
  industry: ["industry", "business_type", "category"],
  service: ["service", "services", "service_interest", "interested_in"],
};

/** Source key used when a row has a campaign (spec E5-S4). */
export const META_ADS_SOURCE = "meta_ads";

export const LEAD_IMPORT_DUPLICATE_MODES: LeadImportDuplicateMode[] = ["skip", "update", "create"];

export const LEAD_IMPORT_DUPLICATE_LABELS: Record<LeadImportDuplicateMode, string> = {
  skip: "Skip duplicates",
  update: "Update existing lead",
  create: "Create anyway",
};

export const LEAD_IMPORT_PREVIEW_LIMIT = 200;
export const LEAD_IMPORT_PREVIEW_HEADERS = ["Row", "Name", "Phone", "Email", "Source", "Status"];
/** Select value for "this field is not in the file". */
export const LEAD_IMPORT_NOT_MAPPED = "none";
