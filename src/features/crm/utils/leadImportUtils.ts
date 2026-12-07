import {
  LEAD_IMPORT_FIELDS,
  LEAD_IMPORT_HEADER_ALIASES,
} from "@/features/crm/constants/leadImport";
import type { CrmPicklistItem } from "@/features/crm/types/settingsTypes";
import type { Lead } from "@/features/crm/types/types";
import type { LeadImportColumns, LeadImportMapping, LeadImportRow, PicklistLookup } from "@/features/crm/types/leadImportTypes";
import { importRowErrors, toImportColumns } from "@/features/crm/utils/leadImportRowUtils";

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

export function buildPicklistLookup(items: CrmPicklistItem[]): PicklistLookup {
  const lookup: PicklistLookup = { source: new Map(), industry: new Map(), service: new Map() };
  for (const item of items) {
    if (item.type !== "source" && item.type !== "industry" && item.type !== "service") continue;
    lookup[item.type].set(item.key.toLowerCase(), item.key);
    lookup[item.type].set(item.label.toLowerCase(), item.key);
  }
  return lookup;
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
    const columns = toImportColumns(raw, mapping, lookup);
    const errors = importRowErrors(columns);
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
