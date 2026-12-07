import type { CreatePostInput, UpdatePostInput } from "@/features/posts-management/types/postInputs";
import type { Post } from "@/features/posts-management/types/types";

// Supabase returns nested relations as either an object or an array.
// PostRow + mapPostRow flatten that into our flat Post type.
export type PostRow = Post & {
  projects:
    | {
        project_name: string;
        clients: { client_name: string } | { client_name: string }[] | null;
      }
    | {
        project_name: string;
        clients: { client_name: string } | { client_name: string }[] | null;
      }[]
    | null;
};

export function mapPostRow(row: PostRow): Post {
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

export function mapPostRows(rows: unknown[]): Post[] {
  return rows.map((row) => mapPostRow(row as PostRow));
}

/** Columns both create and update write. */
export function toPostColumns(input: UpdatePostInput) {
  return {
    project_id: input.projectId,
    post_title: input.postTitle,
    post_type: input.postType,
    socials: input.socials,
    post_links: input.postLinks || {},
    to_be_posted_date: input.toBePostedOn.date,
    to_be_posted_time: input.toBePostedOn.time,
    posted_date: input.posted?.date ?? null,
    posted_time: input.posted?.time ?? null,
    status: input.status,
  };
}

/** Create also stores the production-plan content fields (blank → null). */
export function toNewPostColumns(input: CreatePostInput) {
  return {
    ...toPostColumns(input),
    content_pillar: input.contentPillar ?? null,
    context_description: input.contextDescription ?? null,
    script: input.script ?? null,
    reference_link: input.referenceLink ?? null,
    shoot_date: input.shootDate ?? null,
    shoot_notes: input.shootNotes ?? null,
    source_production_plan_item_id: input.sourceProductionPlanItemId ?? null,
  };
}
