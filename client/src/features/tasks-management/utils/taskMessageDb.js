function pickRelation(value) {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function mapTaskMessageRow(row) {
  return {
    id: row.id,
    task_id: row.task_id,
    author_team_member_id: row.author_team_member_id,
    author_client_id: row.author_client_id,
    body: row.body,
    mentioned_team_member_ids: row.mentioned_team_member_ids ?? [],
    mentioned_client_ids: row.mentioned_client_ids ?? [],
    created_at: row.created_at,
    parent_comment_id: row.parent_comment_id ?? null,
    edited_at: row.edited_at ?? null,
    deleted_at: row.deleted_at ?? null,
    author: pickRelation(row.author),
    author_client: pickRelation(row.author_client),
  };
}
