import { cleanText } from "../lib/cleanText";
import { toDatabaseAnswer } from "../lib/handleErrors";
import { findRowProblem, toLeadChanges, toNewLead } from "../lib/leadImportRow";
import { can } from "../lib/permissions";
import { getTeamMember } from "../lib/signedInUser";
import { io } from "../lib/socket";

const MAX_ROWS = 200;
const UPDATES_AT_ONCE = 10;
const NOT_ALLOWED = { error: "You don't have permission to import leads." };
const UNKNOWN_REASON = "This row may not be saved. Look for it before you import it again.";

// Why a row was not saved, without the database's own text
function toFailedRow(row, error) {
  console.error(`Import row failed: ${error.message}`);
  return { row_number: row.row_number, error: toDatabaseAnswer(error)?.[1] ?? UNKNOWN_REASON };
}

// Add the new leads together. When the database refuses them, add them one by one to find the bad rows.
// After any other error they may be saved, so do not send them again. Answers the rows that failed
async function createRows(supabase, rows) {
  if (!rows.length) return [];
  try {
    await supabase.from("dc_leads").insert(rows.map(toNewLead)).throwOnError();
    return [];
  } catch (error) {
    if (!toDatabaseAnswer(error)) return rows.map((row) => toFailedRow(row, error));
  }

  const failed = [];
  for (const row of rows) {
    try {
      await supabase.from("dc_leads").insert(toNewLead(row)).throwOnError();
    } catch (error) {
      failed.push(toFailedRow(row, error));
    }
  }
  return failed;
}

// Fill one lead from a row. Answers the failed row, or null when it is saved
async function updateRow(supabase, row) {
  try {
    const { data } = await supabase
      .from("dc_leads")
      .update(toLeadChanges(row))
      .eq("id", row.lead_id)
      .select("id")
      .throwOnError();
    return data.length ? null : { row_number: row.row_number, error: "This lead is not there any more." };
  } catch (error) {
    return toFailedRow(row, error);
  }
}

// Fill the leads that are already there, a few at a time. Answers the rows that failed.
// Rows for the same lead go one after the other, because the last row of the file wins
async function updateRows(supabase, rows) {
  const failed = [];
  const leadIds = [...new Set(rows.map((row) => row.lead_id))];
  const updateLead = async (leadId) => {
    for (const row of rows.filter((item) => item.lead_id === leadId)) {
      const failedRow = await updateRow(supabase, row);
      if (failedRow) failed.push(failedRow);
    }
  };
  for (let from = 0; from < leadIds.length; from += UPDATES_AT_ONCE) {
    await Promise.all(leadIds.slice(from, from + UPDATES_AT_ONCE).map(updateLead));
  }
  return failed;
}

// Save one group of rows from a file. A row with a lead_id fills that lead, the others become new leads.
// Answers { created, updated, failed: [{ row_number, error }] }
export async function importLeads(req, res) {
  const { rows } = req.body;
  const isValid = Array.isArray(rows) && rows.length && rows.length <= MAX_ROWS;
  if (!isValid || !rows.every((row) => Number.isInteger(row?.row_number))) {
    return res.status(400).json({ error: `Send 1 to ${MAX_ROWS} rows at a time.` });
  }
  if (!can(await getTeamMember(res.locals), "leads.import")) return res.status(403).json(NOT_ALLOWED);

  // Check every row again: the browser is not the only one that can call this address
  const checkedRows = rows.map((row) => ({ ...row, problem: findRowProblem(row) }));
  const badRows = checkedRows.filter((row) => row.problem).map(({ row_number, problem }) => ({ row_number, error: problem }));
  const newRows = checkedRows.filter((row) => !row.problem && !row.lead_id);
  const knownRows = checkedRows.filter((row) => !row.problem && row.lead_id);

  const failedCreates = await createRows(res.locals.supabase, newRows);
  io.emit("notifications-changed"); // the assignment rules gave the new leads an owner
  const failedUpdates = await updateRows(res.locals.supabase, knownRows);
  res.json({
    created: newRows.length - failedCreates.length,
    updated: knownRows.length - failedUpdates.length,
    failed: [...badRows, ...failedCreates, ...failedUpdates],
  });
}

// Write a finished import in the audit log: { file_name, created, updated, skipped, failed }
export async function saveImportLog(req, res) {
  const { file_name, created, updated, skipped, failed } = req.body;
  if (![created, updated, skipped, failed].every((count) => Number.isInteger(count) && count >= 0)) {
    return res.status(400).json({ error: "The numbers of this import are not valid." });
  }
  const member = await getTeamMember(res.locals);
  if (!can(member, "leads.import")) return res.status(403).json(NOT_ALLOWED);

  const numbers = `${created} created, ${updated} updated, ${skipped} skipped, ${failed} failed`;
  await res.locals.supabase
    .from("dc_audit_log")
    .insert({
      entity_type: "lead_import",
      field: "import",
      new_value: `${cleanText(file_name) ?? "File"}: ${numbers}`,
      actor_id: member.id,
    })
    .throwOnError();
  res.status(201).json({ success: true });
}
