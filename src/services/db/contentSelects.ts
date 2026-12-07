// Select strings used by DB (see ../db.ts).

export const POST_SELECT = `
  id,
  project_id,
  post_title,
  post_type,
  socials,
  post_links,
  to_be_posted_date,
  to_be_posted_time,
  posted_date,
  posted_time,
  status,
  content_pillar,
  context_description,
  script,
  reference_link,
  shoot_date,
  shoot_notes,
  source_production_plan_item_id,
  created_at,
  projects:sm_projects (
    project_name,
    clients ( client_name )
  )
`;

export const APPROVAL_SELECT = `
  id,
  status,
  project_id,
  requested_by_team_member_id,
  reviewed_by_team_member_id,
  reviewed_at,
  rejection_reason,
  approved_post_id,
  post_payload,
  created_at,
  projects:sm_projects (
    project_name,
    manager_id,
    clients ( client_name )
  ),
  requester:team_members!requested_by_team_member_id (
    member_name
  )
`;

export const PRODUCTION_PLAN_SELECT = `
  id,
  client_id,
  plan_name,
  plan_description,
  shoot_date,
  reels_count,
  images_count,
  carousels_count,
  manager_id,
  shoot_incharge_id,
  created_at,
  updated_at,
  clients (
    id,
    client_name
  ),
  manager:team_members!manager_id (
    id,
    member_name
  ),
  shoot_incharge:team_members!shoot_incharge_id (
    id,
    member_name
  )
`;

export const PLAN_ASSIGNMENT_SELECT = `
  id,
  production_plan_id,
  member_id,
  started_at,
  ended_at,
  created_at,
  updated_at,
  production_plans (
    id,
    plan_name,
    client_id,
    clients ( id, client_name )
  )
`;

export const PRODUCTION_PLAN_ITEM_SELECT = `
  id,
  production_plan_id,
  item_name,
  shoot_date,
  context_description,
  content_pillar,
  script,
  reference_link,
  manager_approval,
  shoot_incharge_approval,
  client_approval,
  shoot_completed,
  shoot_notes,
  post_type,
  socials,
  moved_to_post_id,
  created_at,
  updated_at
`;
