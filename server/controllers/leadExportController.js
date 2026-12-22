import { isId } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { canImportLeads, getTeamMember } from "../lib/getTeamMember";

// The ids of a read go into its address, so they go in groups
const GROUP_SIZE = 200;

// Get what an export adds to the list: when these leads entered each stage. It writes the export in the audit log.
// The browser makes the file. Answers [{ lead_id, to_stage, changed_at }]
export async function exportLeads(req, res) {
  const { ids } = req.body;
  if (!Array.isArray(ids) || !ids.length || !ids.every(isId)) {
    return res.status(400).json({ error: "There are no leads to export." });
  }
  const member = await getTeamMember(res.locals);
  if (!canImportLeads(member)) {
    return res.status(403).json({ error: "Only admins and sales managers can export leads." });
  }

  const { supabase } = res.locals;
  const history = [];
  for (let from = 0; from < ids.length; from += GROUP_SIZE) {
    const query = supabase
      .from("lead_stage_history")
      .select("lead_id, to_stage, changed_at")
      .in("lead_id", ids.slice(from, from + GROUP_SIZE))
      .order("id");
    history.push(...(await getAllRows(query)));
  }

  await supabase
    .from("audit_log")
    .insert({ entity_type: "lead_export", field: "export", new_value: `${ids.length} leads`, actor_id: member.id })
    .throwOnError();
  res.json(history);
}
