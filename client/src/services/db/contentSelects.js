// Select strings used by DB (see ../db.js).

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
