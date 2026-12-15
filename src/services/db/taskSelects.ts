// Select strings used by DB (see ../db.ts).

export const TASK_SELECT = `
  id,
  client_visible,
  type,
  key,
  parent_id,
  sm_project_id,
  dev_project_id,
  other_project_id,
  client_id,
  dependency_client_id,
  title,
  description,
  created_by_team_member_id,
  assigned_to_team_member_id,
  priority,
  due_at,
  status,
  reviewer_id,
  blocked_reason,
  waiting_note,
  version,
  created_at,
  updated_at,
  projects:sm_projects (
    id,
    project_name,
    manager_id,
    manager:team_members!manager_id ( id, member_name ),
    clients ( id, client_name )
  ),
  dev_projects (
    id,
    project_name,
    manager_id,
    manager:team_members!manager_id ( id, member_name ),
    clients ( id, client_name )
  ),
  other_projects (
    id,
    project_name,
    manager_id,
    manager:team_members!manager_id ( id, member_name ),
    clients ( id, client_name )
  ),
  client:clients!client_id (
    id,
    client_name
  ),
  dependency_client:clients!dependency_client_id (
    id,
    client_name
  ),
  created_by:team_members!created_by_team_member_id (
    id,
    member_name
  ),
  assigned_to:team_members!assigned_to_team_member_id (
    id,
    member_name
  ),
  task_followers (
    team_member_id,
    team_members ( id, member_name )
  ),
  task_assignees (
    team_member_id,
    client_id,
    team_members ( id, member_name ),
    clients ( id, client_name )
  )
`;
