// A post of a share link or a report, in the shape that our server gives a post.
// Supabase returns nested relations as either an object or an array
export function mapPostRow(row) {
  const project = Array.isArray(row.projects) ? row.projects[0] ?? null : row.projects;
  const client = project?.clients
    ? Array.isArray(project.clients)
      ? project.clients[0] ?? null
      : project.clients
    : null;

  return {
    id: row.id,
    project_id: row.project_id,
    project_name: project?.project_name,
    client_name: client?.client_name,
    post_title: row.post_title,
    post_type: row.post_type,
    socials: row.socials,
    post_links: row.post_links,
    to_be_posted_date: row.to_be_posted_date,
    to_be_posted_time: row.to_be_posted_time,
    posted_date: row.posted_date,
    posted_time: row.posted_time,
    status: row.status,
    content_pillar: row.content_pillar ?? null,
    context_description: row.context_description ?? null,
    script: row.script ?? null,
    reference_link: row.reference_link ?? null,
    shoot_date: row.shoot_date ?? null,
    shoot_notes: row.shoot_notes ?? null,
    source_production_plan_item_id: row.source_production_plan_item_id ?? null,
    created_at: row.created_at,
  };
}
