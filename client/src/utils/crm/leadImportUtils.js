import { LEAD_IMPORT_FIELDS, LEAD_IMPORT_HEADER_ALIASES, LEAD_IMPORT_FIELD_LABELS } from "@/constants/crm/leadImport";
import { importRowErrors, toImportColumns } from "@/utils/crm/leadImportRowUtils";
import { downloadCsv } from "@/utils/crm/csvUtils";

function normalizeHeader(header) {
  return header.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

// Finds the column of the file for each field, from the names of the columns
export function autoMapHeaders(headers) {
  const normalized = headers.map(normalizeHeader);
  const mapping = {};
  for (const field of LEAD_IMPORT_FIELDS) {
    const index = LEAD_IMPORT_HEADER_ALIASES[field]
      .map((alias) => normalized.indexOf(alias))
      .find((i) => i >= 0);
    mapping[field] = index ?? null;
  }
  return mapping;
}

// Finds the key of a source, industry or service by its key or label, whatever the capitals
export function buildPicklistLookup(items) {
  const lookup = { source: new Map(), industry: new Map(), service: new Map() };
  for (const item of items) {
    if (item.type !== "source" && item.type !== "industry" && item.type !== "service") continue;
    lookup[item.type].set(item.key.toLowerCase(), item.key);
    lookup[item.type].set(item.label.toLowerCase(), item.key);
  }
  return lookup;
}

// File rows → validated import rows. Duplicates match phone (E.164) first, then email, against `existing` leads, then
// against earlier rows of the same file ("file")
export function buildImportRows(dataRows, mapping, lookup, existing) {
  const byPhone = new Map();
  const byEmail = new Map();
  for (const lead of existing) {
    if (lead.phone_e164) byPhone.set(lead.phone_e164, lead.id);
    if (lead.email) byEmail.set(lead.email.toLowerCase(), lead.id);
  }
  const seen = new Set();

  return dataRows.map((raw, index) => {
    const columns = toImportColumns(raw, mapping, lookup);
    const errors = importRowErrors(columns);
    const keys = [columns.phone_e164, columns.email].filter((key) => Boolean(key));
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

// Header-only CSV whose column names auto-map on import
export function leadImportTemplateHeaders() {
  return LEAD_IMPORT_FIELDS.map((field) => LEAD_IMPORT_FIELD_LABELS[field].replace(" *", ""));
}

// Downloads an empty file with the right column names, to fill in and import
export function downloadLeadImportTemplate() {
  downloadCsv("lead-import-template.csv", [leadImportTemplateHeaders()]);
}
