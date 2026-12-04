import { readSheet } from "read-excel-file/browser";

import { LEAD_IMPORT_MAX_ROWS } from "@/features/crm/constants/leadImport";
import { parseCsv } from "@/features/crm/utils/csvUtils";

export type LeadImportFile = { headers: string[]; rows: string[][] };

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).trim();
}

/** Reads a CSV or XLSX file into a header row + data rows (all text). Throws a user-facing message. */
export async function readLeadImportFile(file: File): Promise<LeadImportFile> {
  const name = file.name.toLowerCase();
  let table: string[][];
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
