function pickRelation(value) {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export function mapProjectMessageRow(row) {
  return {
    id: row.id,
    sm_project_id: row.sm_project_id,
    author_team_member_id: row.author_team_member_id,
    author_client_id: row.author_client_id,
    body: row.body,
    mentioned_team_member_ids: row.mentioned_team_member_ids ?? [],
    mentioned_client_ids: row.mentioned_client_ids ?? [],
    created_at: row.created_at,
    author: pickRelation(row.author),
    author_client: pickRelation(row.author_client),
  };
}
