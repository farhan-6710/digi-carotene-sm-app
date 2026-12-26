import { isIdList } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { can } from "../lib/permissions";
import { getTeamMember } from "../lib/signedInUser";

// The ids of a read go into its address, so they go in groups
const GROUP_SIZE = 200;

// Get what an export adds to the list: when these leads entered each stage. It writes the export in the audit log.
// The browser makes the file. Answers [{ lead_id, to_stage, changed_at }]
export async function exportLeads(req, res) {
  const { ids } = req.body;
  if (!isIdList(ids) || !ids.length) {
    return res.status(400).json({ error: "There are no leads to export." });
  }
  const member = await getTeamMember(res.locals);
  if (!can(member, "leads.import")) {
    return res.status(403).json({ error: "You don't have permission to export leads." });
  }

  const { supabase } = res.locals;
  const history = [];
  for (let from = 0; from < ids.length; from += GROUP_SIZE) {
    const query = supabase
      .from("dc_lead_stage_history")
      .select("lead_id, to_stage, changed_at")
      .in("lead_id", ids.slice(from, from + GROUP_SIZE))
      .order("id");
    history.push(...(await getAllRows(query)));
  }

  await supabase
    .from("dc_audit_log")
    .insert({ entity_type: "lead_export", field: "export", new_value: `${ids.length} leads`, actor_id: member.id })
    .throwOnError();
  res.json(history);
}
