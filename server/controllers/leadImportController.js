import { cleanText } from "../lib/cleanText";
import { emailNewOwners } from "../lib/emails/leadEmails";
import { findRowProblem } from "../lib/leads/leadImportRow";
import { can, getScope } from "../lib/permissions";
import { createRows, updateRows } from "../lib/leads/saveImportRows";
import { getTeamMember } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

const MAX_ROWS = 200;
const NOT_ALLOWED = { error: "You don't have permission to import leads." };

// Save one group of rows from a file. A row with a lead_id fills that lead, the others become new leads.
// Answers { created, updated, failed: [{ row_number, error }] }
export async function importLeads(req, res) {
  const { rows } = req.body;
  const isValid = Array.isArray(rows) && rows.length && rows.length <= MAX_ROWS;
  if (!isValid || !rows.every((row) => Number.isInteger(row?.row_number))) {
    return res.status(400).json({ error: `Send 1 to ${MAX_ROWS} rows at a time.` });
  }
  const member = await getTeamMember(res.locals);
  if (!can(member, "leads.import")) return res.status(403).json(NOT_ALLOWED);

  // Check every row again: the browser is not the only one that can call this address
  const checkedRows = rows.map((row) => ({ ...row, problem: findRowProblem(row) }));
  const badRows = checkedRows.filter((row) => row.problem).map(({ row_number, problem }) => ({ row_number, error: problem }));
  const newRows = checkedRows.filter((row) => !row.problem && !row.lead_id);
  const knownRows = checkedRows.filter((row) => !row.problem && row.lead_id);

  const canReadAll = getScope(member, "leads.read") === "all";
  const { failed: failedCreates, ownerIds } = await createRows(res.locals.supabase, newRows, canReadAll);
  tellOrganisation(res.locals, "notifications-changed"); // the assignment rules gave the new leads an owner
  emailNewOwners(res.locals, ownerIds, "gave you new leads");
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
