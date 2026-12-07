import { META_ADS_SOURCE } from "@/features/crm/constants/leadImport";
import { DEFAULT_LEAD_STAGE } from "@/features/crm/constants/leadStages";
import type {
  LeadImportColumns,
  LeadImportField,
  LeadImportMapping,
  PicklistLookup,
} from "@/features/crm/types/leadImportTypes";
import { isValidEmail, toE164 } from "@/features/crm/utils/leadPhoneUtils";

export function titleCase(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/(^|[\s\-'])(\p{L})/gu, (_, sep: string, letter: string) => sep + letter.toUpperCase());
}

/** Meta exports phones as "p:+919876543210"; spreadsheets often drop the "+". */
function cleanPhone(raw: string): string {
  const value = raw.replace(/^p:/i, "").trim();
  return /^91\d{10}$/.test(value) ? `+${value}` : value;
}

function cell(raw: string[], mapping: LeadImportMapping, field: LeadImportField): string {
  const index = mapping[field];
  return index === null ? "" : (raw[index] ?? "").trim();
}

export function toImportColumns(raw: string[], mapping: LeadImportMapping, lookup: PicklistLookup): LeadImportColumns {
  const get = (field: LeadImportField) => cell(raw, mapping, field);
  const phone = cleanPhone(get("phone"));
  const campaign = get("campaign");
  const source = lookup.source.get(get("source").toLowerCase()) ?? (campaign ? META_ADS_SOURCE : null);
  const services = get("service")
    .split(/[,;|]/)
    .map((part) => lookup.service.get(part.trim().toLowerCase()))
    .filter((key): key is string => Boolean(key));
  return {
    name: titleCase(get("name")),
    company: get("company") || null,
    email: get("email").toLowerCase() || null,
    phone: phone || null,
    phone_e164: toE164(phone),
    city: titleCase(get("city")) || null,
    source,
    campaign: campaign || null,
    industry: lookup.industry.get(get("industry").toLowerCase()) ?? null,
    service_interest: [...new Set(services)],
    stage: DEFAULT_LEAD_STAGE,
  };
}

export function importRowErrors(columns: LeadImportColumns): string[] {
  const errors: string[] = [];
  if (!columns.name) errors.push("Name is required");
  if (!columns.phone && !columns.email) errors.push("Phone or email is required");
  if (columns.phone && !columns.phone_e164) errors.push("Invalid phone number");
  if (columns.email && !isValidEmail(columns.email)) errors.push("Invalid email");
  return errors;
}
