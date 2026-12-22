// Select strings used by DB (see ../db.js).

export const TASK_MESSAGE_SELECT = `
  id,
  task_id,
  author_team_member_id,
  author_client_id,
  body,
  mentioned_team_member_ids,
  mentioned_client_ids,
  created_at,
  author:team_members!author_team_member_id (
    id,
    member_name
  ),
  author_client:clients!author_client_id (
    id,
    client_name
  )
`;
