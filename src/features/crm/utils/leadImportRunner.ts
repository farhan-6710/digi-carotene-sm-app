import { LEAD_IMPORT_CHUNK_SIZE } from "@/features/crm/constants/leadImport";
import type { LeadImportDuplicateMode, LeadImportRow, LeadImportSummary } from "@/features/crm/types/leadImportTypes";
import { importUpdatePatch } from "@/features/crm/utils/leadImportUtils";
import { insertImportedLeads, updateImportedLead } from "@/services/crm/leadImportService";

const message = (err: unknown) => (err instanceof Error ? err.message : "Unknown error");

/** Inserts a chunk; if the chunk fails, retries row by row so only bad rows are reported. */
async function insertChunk(rows: LeadImportRow[], summary: LeadImportSummary) {
  try {
    await insertImportedLeads(rows.map((row) => row.columns));
    summary.created += rows.length;
  } catch {
    for (const row of rows) {
      try {
        await insertImportedLeads([row.columns]);
        summary.created += 1;
      } catch (err) {
        summary.failed.push({ rowNumber: row.rowNumber, raw: row.raw, error: message(err) });
      }
    }
  }
}

/** Runs the import for validated rows (spec E5-S4). Pure orchestration over service calls. */
export async function runLeadImport(
  rows: LeadImportRow[],
  mode: LeadImportDuplicateMode,
  onProgress: (done: number) => void,
): Promise<LeadImportSummary> {
  const summary: LeadImportSummary = { created: 0, updated: 0, skipped: 0, failed: [] };
  const toInsert: LeadImportRow[] = [];
  let done = 0;

  for (const row of rows) {
    if (row.errors.length > 0) {
      summary.failed.push({ rowNumber: row.rowNumber, raw: row.raw, error: row.errors.join("; ") });
    } else if (!row.duplicateOf || mode === "create") {
      toInsert.push(row);
    } else if (mode === "update" && row.duplicateOf !== "file") {
      try {
        await updateImportedLead(row.duplicateOf, importUpdatePatch(row.columns));
        summary.updated += 1;
      } catch (err) {
        summary.failed.push({ rowNumber: row.rowNumber, raw: row.raw, error: message(err) });
      }
      onProgress(++done);
    } else {
      summary.skipped += 1;
    }
  }

  for (let i = 0; i < toInsert.length; i += LEAD_IMPORT_CHUNK_SIZE) {
    const chunk = toInsert.slice(i, i + LEAD_IMPORT_CHUNK_SIZE);
    await insertChunk(chunk, summary);
    done += chunk.length;
    onProgress(done);
  }
  return summary;
}
