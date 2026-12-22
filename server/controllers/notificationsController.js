import { getTeamMemberId } from "../lib/getTeamMemberId";

const COLUMNS = "id, notification_type, title, message, related_id, created_at";
const TYPES = ["approval", "post_digest", "task", "task_digest"];

// The bell counts the pending approvals themselves, so their notifications are not counted here
const COUNTED_TYPES = ["post_digest", "task", "task_digest"];

// Get the signed-in member's unread notifications, newest first.
// Admins and managers may also read the approvals of others, so ask only for their own
export async function getNotifications(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json([]);

  // One query per type: Supabase returns at most 1,000 rows, so one busy type must not push out the others
  const answers = await Promise.all(
    TYPES.map((type) =>
      res.locals.supabase
        .from("notifications")
        .select(COLUMNS)
        .eq("recipient_team_member_id", teamMemberId)
        .eq("status", "unread")
        .eq("notification_type", type)
        .order("created_at", { ascending: false })
        .throwOnError(),
    ),
  );
  const notifications = answers.flatMap((answer) => answer.data);
  res.json(notifications.toSorted((a, b) => b.created_at.localeCompare(a.created_at)));
}

// Count the signed-in member's unread notifications for the bell
export async function getNotificationsCount(_req, res) {
  const teamMemberId = await getTeamMemberId(res.locals);
  if (!teamMemberId) return res.json({ count: 0 });

  // head: only the number, no rows, so it is also right above 1,000
  const { count } = await res.locals.supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("recipient_team_member_id", teamMemberId)
    .eq("status", "unread")
    .in("notification_type", COUNTED_TYPES)
    .throwOnError();
  res.json({ count: count ?? 0 });
}

// Mark one notification as read. When it already was, nothing changes and that is fine
export async function markNotificationRead(req, res) {
  await res.locals.supabase
    .from("notifications")
    .update({ status: "read", read_at: new Date().toISOString() })
    .eq("id", req.params.id)
    .eq("status", "unread")
    .throwOnError();
  res.json({ success: true });
}
