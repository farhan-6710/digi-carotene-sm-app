export const POST_COLUMNS = `id, project_id, post_title, post_type, socials, post_links, to_be_posted_date,
  to_be_posted_time, posted_date, posted_time, status, content_pillar, context_description, script, reference_link,
  shoot_date, shoot_notes, source_production_plan_item_id, created_at,
  projects:sm_projects ( project_name, clients ( client_name ) )`;

export const POST_NOT_FOUND = { error: "Post not found." };

// A post with the names of its project and client, instead of their rows
export function toPost({ projects, ...post }) {
  return { ...post, project_name: projects?.project_name, client_name: projects?.clients?.client_name };
}
