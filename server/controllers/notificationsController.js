import { getAllRows } from "../lib/getAllRows";
import { toClock } from "../lib/shootSlots";
import { getTeamMemberId } from "../lib/signedInUser";

const TABLE = "dc_notifications";

// All unread ones are shown, and this many of those that were read
const MAX_READ = 50;

const COLUMNS = `id, type, text, count, read_at, created_at,
  actor_team_member:dc_team_members!actor_team_member_id ( id, member_name ),
  actor_client:dc_clients!actor_client_id ( id, client_name ),
  task:dc_tasks ( id, key, title ), lead:dc_leads ( id, name ), comment:dc_task_comments ( body ),
  plan:dc_production_plans ( id, plan_name ),
  shoot:dc_shoot_bookings ( id, shoot_date, start_time, client:dc_clients ( client_name ) )`;

// Who did it, as { id, name }. Null when nobody did
function toActor({ actor_team_member, actor_client }) {
  if (actor_team_member) return { id: actor_team_member.id, name: actor_team_member.member_name };
  return actor_client ? { id: actor_client.id, name: actor_client.client_name } : null;
}

// What it is about: a task, a production plan, a shoot, a lead, or many leads at once
function toTarget({ task, plan, shoot, lead }) {
  if (task) return { type: "task", id: task.id, key: task.key, label: task.title };
  if (plan) return { type: "plan", id: plan.id, label: plan.plan_name };
  if (shoot) {
    const { id, shoot_date, start_time, client } = shoot;
    return { type: "shoot", id, label: client?.client_name ?? "Shoot", shoot_date, start_time: toClock(start_time) };
  }
  return lead ? { type: "lead", id: lead.id, label: lead.name } : { type: "leads" };
}

const toNotification = (row) => ({
  id: row.id,
  type: row.type,
  actor: toActor(row),
  target: toTarget(row),
  text: row.comment?.body ?? row.text,
  count: row.count,
  read_at: row.read_at,
  created_at: row.created_at,
});

// Get the member's notifications, newest first. Row level security leaves out what they may not open
export async function getNotifications(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json([]);

  const select = () =>
    res.locals.supabase
      .from(TABLE)
      .select(COLUMNS)
      .eq("recipient_id", teamMemberId)
      .order("created_at", { ascending: false })
      .order("id");
  const unread = await getAllRows(select().is("read_at", null));
  const { data: read } = await select().not("read_at", "is", null).limit(MAX_READ).throwOnError();

  const rows = [...unread, ...read].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(rows.map(toNotification));
}

// Count the member's unread notifications, for the bell
export async function getUnreadNotificationsCount(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json({ count: 0 });

  const { count } = await res.locals.supabase
    .from(TABLE)
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", teamMemberId)
    .is("read_at", null)
    .throwOnError();
  res.json({ count: count ?? 0 });
}

// Mark one notification as read. Row level security finds only the member's own
export async function markNotificationRead(req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .update({ read_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(404).json({ error: "Notification not found." });
  res.json({ success: true });
}

// Mark all of the member's notifications as read
export async function markAllNotificationsRead(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.status(403).json({ error: "Only team members have notifications." });

  await res.locals.supabase
    .from(TABLE)
    .update({ read_at: new Date().toISOString() })
    .eq("recipient_id", teamMemberId)
    .is("read_at", null)
    .throwOnError();
  res.json({ success: true });
}
