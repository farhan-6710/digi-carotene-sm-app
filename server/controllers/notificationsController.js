import { isId } from "../lib/checkId";
import { getTeamMemberId } from "../lib/getTeamMemberId";
import { isFilled } from "../lib/isFilled";

const COLUMNS = "id, notification_type, title, message, related_id, created_at";
const TYPES = ["approval", "post_digest", "task", "task_digest"];

// The bell counts the pending approvals themselves, so their notifications are not counted here
const COUNTED_TYPES = ["post_digest", "task", "task_digest"];

const MAX_NOTIFICATIONS = 500;
const MAX_TITLE_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 2000;

// True when this can be saved as a notification
function isValidNotification(notification) {
  const { recipient_team_member_id, notification_type, title, message, related_id } = notification ?? {};
  return (
    isId(recipient_team_member_id) &&
    TYPES.includes(notification_type) &&
    isFilled(title) &&
    isFilled(message) &&
    (related_id == null || isId(related_id))
  );
}

// The columns to save. A text that is too long is cut, because the task or post it is about is already saved
function toColumns({ recipient_team_member_id, notification_type, title, message, related_id }) {
  return {
    recipient_team_member_id,
    notification_type,
    title: title.slice(0, MAX_TITLE_LENGTH),
    message: message.slice(0, MAX_MESSAGE_LENGTH),
    related_id: related_id ?? null,
    status: "unread",
  };
}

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

// Create notifications for team members. The rows are not read back: the sender may not see them
export async function createNotifications(req, res) {
  const notifications = req.body;
  const isValid =
    Array.isArray(notifications) &&
    notifications.length > 0 &&
    notifications.length <= MAX_NOTIFICATIONS &&
    notifications.every(isValidNotification);
  if (!isValid) return res.status(400).json({ error: "These notifications can't be sent." });

  await res.locals.supabase.from("notifications").insert(notifications.map(toColumns)).throwOnError();
  res.status(201).json({ success: true });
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

// Mark every notification about one thing as read, such as a reviewed post approval.
// Admins and managers do this for all reviewers, so it does not ask only for their own
export async function markRelatedNotificationsRead(req, res) {
  await res.locals.supabase
    .from("notifications")
    .update({ status: "read", read_at: new Date().toISOString() })
    .eq("related_id", req.params.relatedId)
    .eq("status", "unread")
    .throwOnError();
  res.json({ success: true });
}
