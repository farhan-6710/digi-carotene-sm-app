import { readSheet } from "read-excel-file/browser";

import {
  LEAD_IMPORT_FIELD_LABELS,
  LEAD_IMPORT_FIELDS,
  LEAD_IMPORT_HEADER_ALIASES,
  LEAD_IMPORT_MAX_ROWS,
} from "@/constants/leads/leadImport";
import { downloadCsv, parseCsv } from "@/utils/leads/csv";

function cellText(value) {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).trim();
}

// Reads a CSV or XLSX file into a header row + data rows (all text). Throws a user-facing message
export async function readLeadImportFile(file) {
  const name = file.name.toLowerCase();
  let table;
  if (name.endsWith(".csv")) {
    table = parseCsv(await file.text());
  } else if (name.endsWith(".xlsx")) {
    const sheet = await readSheet(file);
    table = sheet.map((row) => row.map(cellText)).filter((row) => row.some(Boolean));
  } else {
    throw new Error("Upload a .csv or .xlsx file.");
  }
  const [headers, ...rows] = table;
  if (!headers || rows.length === 0) throw new Error("The file has no data rows.");
  if (rows.length > LEAD_IMPORT_MAX_ROWS) {
    throw new Error(`The file has ${rows.length} rows. The limit is ${LEAD_IMPORT_MAX_ROWS} per import.`);
  }
  return { headers: headers.map((header) => header.trim()), rows };
}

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

// Header-only CSV whose column names auto-map on import
export function leadImportTemplateHeaders() {
  return LEAD_IMPORT_FIELDS.map((field) => LEAD_IMPORT_FIELD_LABELS[field].replace(" *", ""));
}

// Downloads an empty file with the right column names, to fill in and import
export function downloadLeadImportTemplate() {
  downloadCsv("lead-import-template.csv", [leadImportTemplateHeaders()]);
}
