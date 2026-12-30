import { LEAD_IMPORT_CHUNK_SIZE } from "@/constants/leads/leadImport";
import { importLeads } from "@/services/leads/leadFilesService";

const toFailed = (row, error) => ({ rowNumber: row.rowNumber, raw: row.raw, error });

// Sort the rows before sending: which ones go to the server, which are skipped and which are not valid.
// mode: what to do with duplicates, "skip", "update" or "create"
export function planImport(rows, mode) {
  const validRows = rows.filter((row) => row.errors.length === 0);
  // A row that repeats another row of the same file has no saved lead to update
  const isSkipped = (row) => row.duplicateOf && (mode === "skip" || (mode === "update" && row.duplicateOf === "file"));

  return {
    rowsToSend: validRows
      .filter((row) => !isSkipped(row))
      .map((row) => ({ ...row, leadId: mode === "update" ? row.duplicateOf : null })),
    skipped: validRows.filter(isSkipped).length,
    failed: rows.filter((row) => row.errors.length > 0).map((row) => toFailed(row, row.errors.join("; "))),
  };
}

// The rows that were not imported because a group failed. Without a clear answer of the server
// the rows of that group may be saved, so they are never sent again
function rowsAfterProblem(group, laterRows, error) {
  const isUnclear = !error.status || error.status >= 500;
  const groupText = isUnclear
    ? `${error.message} This row may be saved. Look for it before you import it again.`
    : `Not imported: ${error.message}`;
  return [
    ...group.map((row) => toFailed(row, groupText)),
    ...laterRows.map((row) => toFailed(row, "Not imported: the import stopped before this row.")),
  ];
}

// Send the rows to the import API, one group after the other. A group that fails ends the import.
// Answers { created, updated, skipped, failed, problem }; problem is the message of the group that failed
export async function importInGroups(rows, mode, onProgress) {
  const { rowsToSend, skipped, failed } = planImport(rows, mode);
  const alreadyDone = rows.length - rowsToSend.length;
  let summary = { created: 0, updated: 0, skipped, failed, problem: null };
  onProgress(alreadyDone);

  for (let from = 0; from < rowsToSend.length; from += LEAD_IMPORT_CHUNK_SIZE) {
    const end = from + LEAD_IMPORT_CHUNK_SIZE;
    const group = rowsToSend.slice(from, end);
    try {
      const saved = await importLeads(
        group.map((row) => ({ ...row.columns, row_number: row.rowNumber, lead_id: row.leadId })),
      );
      const failedRows = saved.failed.map(({ row_number, error }) =>
        toFailed(group.find((row) => row.rowNumber === row_number), error),
      );
      summary = {
        ...summary,
        created: summary.created + saved.created,
        updated: summary.updated + saved.updated,
        failed: [...summary.failed, ...failedRows],
      };
      onProgress(alreadyDone + from + group.length);
    } catch (error) {
      const notImported = rowsAfterProblem(group, rowsToSend.slice(end), error);
      return { ...summary, failed: [...summary.failed, ...notImported], problem: error.message };
    }
  }
  return summary;
}
