import { DEFAULT_LEAD_STAGE } from "@/features/crm/constants/leadStages";
import {
  LEAD_IMPORT_FIELDS,
  LEAD_IMPORT_HEADER_ALIASES,
  META_ADS_SOURCE,
} from "@/features/crm/constants/leadImport";
import type {
  CrmPicklistItem,
  Lead,
  LeadImportColumns,
  LeadImportField,
  LeadImportMapping,
  LeadImportRow,
} from "@/features/crm/types/types";
import { isValidEmail, toE164 } from "@/features/crm/utils/leadPhoneUtils";

/** Label or key (lower case) → picklist key, per type. */
export type PicklistLookup = Record<"source" | "industry" | "service", Map<string, string>>;

export function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

export function autoMapHeaders(headers: string[]): LeadImportMapping {
  const normalized = headers.map(normalizeHeader);
  const mapping = {} as LeadImportMapping;
  for (const field of LEAD_IMPORT_FIELDS) {
    const index = LEAD_IMPORT_HEADER_ALIASES[field]
      .map((alias) => normalized.indexOf(alias))
      .find((i) => i >= 0);
    mapping[field] = index ?? null;
  }
  return mapping;
}

export function titleCase(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/(^|[\s\-'])(\p{L})/gu, (_, sep: string, letter: string) => sep + letter.toUpperCase());
}

export function buildPicklistLookup(items: CrmPicklistItem[]): PicklistLookup {
  const lookup: PicklistLookup = { source: new Map(), industry: new Map(), service: new Map() };
  for (const item of items) {
    if (item.type !== "source" && item.type !== "industry" && item.type !== "service") continue;
    lookup[item.type].set(item.key.toLowerCase(), item.key);
    lookup[item.type].set(item.label.toLowerCase(), item.key);
  }
  return lookup;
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

function toColumns(raw: string[], mapping: LeadImportMapping, lookup: PicklistLookup): LeadImportColumns {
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

function rowErrors(columns: LeadImportColumns): string[] {
  const errors: string[] = [];
  if (!columns.name) errors.push("Name is required");
  if (!columns.phone && !columns.email) errors.push("Phone or email is required");
  if (columns.phone && !columns.phone_e164) errors.push("Invalid phone number");
  if (columns.email && !isValidEmail(columns.email)) errors.push("Invalid email");
  return errors;
}

/**
 * File rows → validated import rows. Duplicates match phone (E.164) first, then email,
 * against `existing` leads, then against earlier rows of the same file ("file").
 */
export function buildImportRows(
  dataRows: string[][],
  mapping: LeadImportMapping,
  lookup: PicklistLookup,
  existing: Pick<Lead, "id" | "phone_e164" | "email">[],
): LeadImportRow[] {
  const byPhone = new Map<string, string>();
  const byEmail = new Map<string, string>();
  for (const lead of existing) {
    if (lead.phone_e164) byPhone.set(lead.phone_e164, lead.id);
    if (lead.email) byEmail.set(lead.email.toLowerCase(), lead.id);
  }
  const seen = new Set<string>();

  return dataRows.map((raw, index) => {
    const columns = toColumns(raw, mapping, lookup);
    const errors = rowErrors(columns);
    const keys = [columns.phone_e164, columns.email].filter((key): key is string => Boolean(key));
    const existingId =
      (columns.phone_e164 && byPhone.get(columns.phone_e164)) ||
      (columns.email && byEmail.get(columns.email)) ||
      null;
    const inFile = keys.some((key) => seen.has(key));
    if (errors.length === 0) keys.forEach((key) => seen.add(key));
    return {
      rowNumber: index + 2,
      raw,
      columns,
      errors,
      duplicateOf: existingId ?? (inFile ? "file" : null),
    };
  });
}

/** Update mode only fills in values present in the file (never touches stage or owner). */
export function importUpdatePatch(columns: LeadImportColumns): Partial<LeadImportColumns> {
  const patch: Partial<LeadImportColumns> = { name: columns.name };
  if (columns.company) patch.company = columns.company;
  if (columns.email) patch.email = columns.email;
  if (columns.phone) {
    patch.phone = columns.phone;
    patch.phone_e164 = columns.phone_e164;
  }
  if (columns.city) patch.city = columns.city;
  if (columns.source) patch.source = columns.source;
  if (columns.campaign) patch.campaign = columns.campaign;
  if (columns.industry) patch.industry = columns.industry;
  if (columns.service_interest.length > 0) patch.service_interest = columns.service_interest;
  return patch;
}
