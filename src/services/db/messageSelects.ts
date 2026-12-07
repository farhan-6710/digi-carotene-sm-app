// Select strings used by DB (see ../db.ts).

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

export const PROJECT_MESSAGE_SELECT = `
  id,
  sm_project_id,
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

export const SUBTASK_SELECT = `
  id,
  parent_task_id,
  title,
  description,
  created_by_team_member_id,
  created_by_client_id,
  assigned_to_team_member_id,
  assigned_to_client_id,
  priority,
  eta_date,
  eta_time,
  status,
  created_at,
  updated_at,
  created_by:team_members!created_by_team_member_id (
    id,
    member_name
  ),
  created_by_client:clients!created_by_client_id (
    id,
    client_name
  ),
  assigned_to:team_members!assigned_to_team_member_id (
    id,
    member_name
  ),
  assigned_to_client:clients!assigned_to_client_id (
    id,
    client_name
  ),
  subtask_assignees (
    team_member_id,
    client_id,
    team_members ( id, member_name ),
    clients ( id, client_name )
  )
`;
