// Select strings used by DB (see ../db.ts).

export const PROJECT_SELECT = `
  id,
  project_name,
  client_id,
  socials,
  manager_id,
  start_date,
  eta_date,
  is_active,
  committed_single_posts,
  committed_carousels,
  committed_reels,
  committed_stories,
  committed_videos,
  created_at,
  updated_at,
  clients ( id, client_name ),
  team_members:manager_id ( id, member_name, team_role )
`;

export const DEV_PROJECT_SELECT = `
  id,
  project_name,
  client_id,
  manager_id,
  description,
  repo_url,
  staging_url,
  production_url,
  start_date,
  eta_date,
  status,
  created_at,
  updated_at,
  clients ( id, client_name ),
  team_members:manager_id ( id, member_name, team_role )
`;

export const OTHER_PROJECT_SELECT = `
  id,
  project_name,
  client_id,
  manager_id,
  description,
  start_date,
  eta_date,
  is_active,
  created_at,
  updated_at,
  clients ( id, client_name ),
  team_members:manager_id ( id, member_name, team_role )
`;

export const ASSIGNMENT_SELECT = `
  id,
  project_id,
  member_id,
  started_at,
  ended_at,
  created_at,
  updated_at,
  projects:sm_projects (
    id,
    project_name,
    client_id,
    clients ( id, client_name )
  )
`;

export const DEV_ASSIGNMENT_SELECT = `
  id,
  project_id,
  member_id,
  started_at,
  ended_at,
  created_at,
  updated_at,
  projects:dev_projects (
    id,
    project_name,
    client_id,
    clients ( id, client_name )
  )
`;

export const OTHER_ASSIGNMENT_SELECT = `
  id,
  project_id,
  member_id,
  started_at,
  ended_at,
  created_at,
  updated_at,
  projects:other_projects (
    id,
    project_name,
    client_id,
    clients ( id, client_name )
  )
`;
