import { getAllRows } from "../lib/getAllRows";
import { getTeamMemberId } from "../lib/signedInUser";

const COLUMNS = "id, notification_type, title, message, related_id, status, created_at";

// The post approvals are not here: the bell and the pages show the requests themselves
const TYPES = ["task", "task_digest", "lead_assigned"];

// How many read notifications stay in the list
const READ_LIMIT = 30;

// Get the signed-in member's notifications, newest first: every unread one and the latest that were read.
// Admins and managers may also read some of others, so ask only for their own
export async function getNotifications(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json([]);

  const selectOwn = (status) =>
    res.locals.supabase
      .from("dc_notifications")
      .select(COLUMNS)
      .eq("recipient_team_member_id", teamMemberId)
      .eq("status", status)
      .in("notification_type", TYPES)
      .order("created_at", { ascending: false })
      .order("id");
  const [unread, read] = await Promise.all([
    getAllRows(selectOwn("unread")),
    selectOwn("read").limit(READ_LIMIT).throwOnError(),
  ]);
  res.json([...unread, ...read.data].toSorted((a, b) => b.created_at.localeCompare(a.created_at)));
}

// Count the signed-in member's unread notifications for the bell
export async function getNotificationsCount(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json({ count: 0 });

  // head: only the number, no rows, so it is also right above 1,000
  const { count } = await res.locals.supabase
    .from("dc_notifications")
    .select("id", { count: "exact", head: true })
    .eq("recipient_team_member_id", teamMemberId)
    .eq("status", "unread")
    .in("notification_type", TYPES)
    .throwOnError();
  res.json({ count: count ?? 0 });
}

// Mark one notification as read. When it already was, nothing changes and that is fine
export async function markNotificationRead(req, res) {
  await res.locals.supabase
    .from("dc_notifications")
    .update({ status: "read", read_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("status", "unread")
    .throwOnError();
  res.json({ success: true });
}
