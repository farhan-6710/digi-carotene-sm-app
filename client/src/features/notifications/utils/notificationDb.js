export function mapDbRowToNotification(row) {
  return {
    id: row.id,
    recipient_team_member_id: row.recipient_team_member_id,
    notification_type: row.notification_type,
    title: row.title,
    message: row.message,
    status: row.status,
    related_id: row.related_id,
    created_at: row.created_at,
    read_at: row.read_at,
  };
}
