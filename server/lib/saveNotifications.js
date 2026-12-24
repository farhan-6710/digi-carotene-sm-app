const MAX_TITLE_LENGTH = 200;
const MAX_MESSAGE_LENGTH = 2000;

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

// Save new notifications. The rows are not read back: the sender may not see them
export async function saveNotifications(supabase, notifications) {
  await supabase.from("dc_notifications").insert(notifications.map(toColumns)).throwOnError();
}
