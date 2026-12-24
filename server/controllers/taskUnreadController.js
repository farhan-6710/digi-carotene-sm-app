import { isIdList } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { getTeamMemberId } from "../lib/signedInUser";

// Get how many comments the member has not read: { ids } of tasks. Answers { task id: number }, without tasks that
// have none. A POST, because the ids of a long list do not fit in an address
export async function getUnreadCounts(req, res) {
  const { ids } = req.body;
  if (!isIdList(ids)) return res.status(400).json({ error: "The request is not valid." });

  const rows = await getAllRows(res.locals.supabase.rpc("dc_task_unread_counts", { p_task_ids: ids }).order("task_id"));
  res.json(Object.fromEntries(rows.map((row) => [row.task_id, row.unread])));
}

// Mark the comments of a task as read by the member, now
export async function markCommentsRead(req, res) {
  const team_member_id = await getTeamMemberId(res.locals);
  if (!team_member_id) return res.status(403).json({ error: "Only the team can mark comments as read." });

  await res.locals.supabase
    .from("dc_task_comment_reads")
    .upsert({ task_id: req.params.id, team_member_id, last_read_at: new Date().toISOString() })
    .throwOnError();
  res.json({ success: true });
}
