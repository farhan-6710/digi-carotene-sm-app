import { toDatabaseAnswer } from "../handleErrors";
import { toLeadChanges, toNewLead } from "./leadImportRow";

const UPDATES_AT_ONCE = 10;
const UNKNOWN_REASON = "This row may not be saved. Look for it before you import it again.";

// Why a row was not saved, without the database's own text
function toFailedRow(row, error) {
  console.error(`Import row failed: ${error.message}`);
  return { row_number: row.row_number, error: toDatabaseAnswer(error)?.[1] ?? UNKNOWN_REASON };
}

// Add new leads and answer their owners, whom the assignment rules picked. Only someone who may read every lead can ask
// for the owners: for others the database would refuse the whole import
async function insertLeads(supabase, leads, canReadAll) {
  const query = supabase.from("dc_leads").insert(leads);
  if (canReadAll) query.select("owner_id");
  const { data } = await query.throwOnError();
  return (data ?? []).map((lead) => lead.owner_id);
}

// Add the new leads together. When the database refuses them, add them one by one to find the bad rows.
// After any other error they may be saved, so do not send them again. Answers { failed, ownerIds }
export async function createRows(supabase, rows, canReadAll) {
  if (!rows.length) return { failed: [], ownerIds: [] };
  try {
    return { failed: [], ownerIds: await insertLeads(supabase, rows.map(toNewLead), canReadAll) };
  } catch (error) {
    if (!toDatabaseAnswer(error)) return { failed: rows.map((row) => toFailedRow(row, error)), ownerIds: [] };
  }

  const failed = [];
  const ownerIds = [];
  for (const row of rows) {
    try {
      ownerIds.push(...(await insertLeads(supabase, toNewLead(row), canReadAll)));
    } catch (error) {
      failed.push(toFailedRow(row, error));
    }
  }
  return { failed, ownerIds };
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
export async function updateRows(supabase, rows) {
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
