import { format, lastDayOfMonth, startOfMonth } from "date-fns";

import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type {
  Post,
  PostType,
  StatusKey,
  PostLinks,
} from "@/features/posts-management/types/types";
import { getPostStatusUpdateFields } from "@/features/posts-management/utils/postStatusUtils";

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

const POSTS_PAGE_SIZE = 1000;

function mapPostRows(rows: unknown[]): Post[] {
  return rows.map((row) => mapPostRow(row as PostRow));
}

function todayDateString(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export type PostDateTimeInput = {
  date: string;
  time: string;
};

export type CreatePostInput = {
  projectId: string;
  postTitle: string | null;
  postType: PostType;
  socials: string[] | null;
  postLinks?: PostLinks | null;
  toBePostedOn: PostDateTimeInput;
  posted: PostDateTimeInput | null;
  status: StatusKey;
  /** Optional — set when creating a post from production plan content. */
  contentPillar?: string | null;
  contextDescription?: string | null;
  script?: string | null;
  referenceLink?: string | null;
  shootDate?: string | null;
  shootNotes?: string | null;
  sourceProductionPlanItemId?: string | null;
};

export type UpdatePostInput = CreatePostInput;

/**
 * Every post, paged past Supabase's 1,000-row cap. Dashboard and Analytics both
 * count from this list by `to_be_posted_date` (filterPostsByDateRange).
 */
export async function fetchAllPosts(): Promise<Post[]> {
  const posts: Post[] = [];
  for (let from = 0; ; from += POSTS_PAGE_SIZE) {
    const { data, error } = await supabase
      .from(DB.POSTS.TABLE)
      .select(DB.POSTS.SELECT)
      .order("to_be_posted_date", { ascending: true })
      .order("to_be_posted_time", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + POSTS_PAGE_SIZE - 1);

    if (error) {
      throw error;
    }

    posts.push(...mapPostRows(data ?? []));
    if (!data || data.length < POSTS_PAGE_SIZE) return posts;
  }
}

export async function fetchPostsForMonth(
  year: number,
  month: number,
  /** When set, only posts on these projects. Empty array → no posts. Omit/null → all. */
  projectIds?: string[] | null,
): Promise<Post[]> {
  if (projectIds && projectIds.length === 0) {
    return [];
  }

  const monthStart = startOfMonth(new Date(year, month - 1, 1));
  const start = format(monthStart, "yyyy-MM-dd");
  const end = format(lastDayOfMonth(monthStart), "yyyy-MM-dd");

  let query = supabase
    .from(DB.POSTS.TABLE)
    .select(DB.POSTS.SELECT)
    .gte("to_be_posted_date", start)
    .lte("to_be_posted_date", end);

  if (projectIds) {
    query = query.in("project_id", projectIds);
  }

  const { data, error } = await query
    .order("to_be_posted_date", { ascending: true })
    .order("to_be_posted_time", { ascending: true });

  if (error) {
    throw error;
  }

  return mapPostRows(data ?? []);
}

/** Posted posts whose schedule day (`to_be_posted_date`) falls in the month. */
export async function fetchPostedPostsForMonth(
  year: number,
  month: number,
): Promise<Post[]> {
  const monthStart = startOfMonth(new Date(year, month - 1, 1));
  const start = format(monthStart, "yyyy-MM-dd");
  const end = format(lastDayOfMonth(monthStart), "yyyy-MM-dd");

  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .select(DB.POSTS.SELECT)
    .eq("status", "posted")
    .gte("to_be_posted_date", start)
    .lte("to_be_posted_date", end)
    .order("to_be_posted_date", { ascending: true })
    .order("to_be_posted_time", { ascending: true });

  if (error) {
    throw error;
  }

  return mapPostRows(data ?? []);
}

export async function fetchPostsForProjectId(projectId: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .select(DB.POSTS.SELECT)
    .eq("project_id", projectId)
    .order("to_be_posted_date", { ascending: true })
    .order("to_be_posted_time", { ascending: true });

  if (error) {
    throw error;
  }

  return mapPostRows(data ?? []);
}

export async function fetchPostsForClientId(clientId: string): Promise<Post[]> {
  const { data: projectRows, error: projectError } = await supabase
    .from(DB.PROJECTS.TABLE)
    .select("id")
    .eq("client_id", clientId);

  if (projectError) {
    throw projectError;
  }

  const projectIds = (projectRows ?? []).map((row) => row.id);
  if (projectIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .select(DB.POSTS.SELECT)
    .in("project_id", projectIds)
    .order("to_be_posted_date", { ascending: true })
    .order("to_be_posted_time", { ascending: true });

  if (error) {
    throw error;
  }

  return mapPostRows(data ?? []);
}

export async function fetchPostsForDate(
  date: string,
  /** When set, only posts on these projects. Empty array → no posts. Omit/null → all. */
  projectIds?: string[] | null,
): Promise<Post[]> {
  if (projectIds && projectIds.length === 0) {
    return [];
  }

  let query = supabase
    .from(DB.POSTS.TABLE)
    .select(DB.POSTS.SELECT)
    .eq("to_be_posted_date", date);

  if (projectIds) {
    query = query.in("project_id", projectIds);
  }

  const { data, error } = await query.order("to_be_posted_time", {
    ascending: true,
  });

  if (error) {
    throw error;
  }

  return mapPostRows(data ?? []);
}

export async function fetchTodayPosts(): Promise<Post[]> {
  return fetchPostsForDate(todayDateString());
}

export async function fetchNotPostedPosts(limit?: number): Promise<Post[]> {
  let query = supabase
    .from(DB.POSTS.TABLE)
    .select(DB.POSTS.SELECT)
    .eq("status", "editing")
    .order("to_be_posted_date", { ascending: true })
    .order("to_be_posted_time", { ascending: true });

  if (limit !== undefined) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return mapPostRows(data ?? []);
}

export async function createPost(input: CreatePostInput): Promise<Post> {
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .insert({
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
      content_pillar: input.contentPillar ?? null,
      context_description: input.contextDescription ?? null,
      script: input.script ?? null,
      reference_link: input.referenceLink ?? null,
      shoot_date: input.shootDate ?? null,
      shoot_notes: input.shootNotes ?? null,
      source_production_plan_item_id: input.sourceProductionPlanItemId ?? null,
    })
    .select(DB.POSTS.SELECT)
    .single();

  if (error) {
    throw error;
  }

  return mapPostRow(data as unknown as PostRow);
}

export async function fetchPostById(postId: string): Promise<Post | null> {
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .select(DB.POSTS.SELECT)
    .eq("id", postId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  return mapPostRow(data as unknown as PostRow);
}

export async function updatePost(
  postId: string,
  input: UpdatePostInput,
): Promise<Post> {
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .update({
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
    })
    .eq("id", postId)
    .select(DB.POSTS.SELECT)
    .single();

  if (error) {
    throw error;
  }

  return mapPostRow(data as unknown as PostRow);
}

export async function updatePostStatus(
  postId: string,
  status: StatusKey,
): Promise<Post> {
  const { postedDate, postedTime } = getPostStatusUpdateFields(status);

  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .update({ status, posted_date: postedDate, posted_time: postedTime })
    .eq("id", postId)
    .select(DB.POSTS.SELECT)
    .single();

  if (error) {
    throw error;
  }

  return mapPostRow(data as unknown as PostRow);
}

export async function deletePost(postId: string): Promise<void> {
  const { error } = await supabase.from(DB.POSTS.TABLE).delete().eq("id", postId);

  if (error) {
    throw error;
  }
}

export async function deletePostsByIds(ids: string[]): Promise<void> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;

  const { error } = await supabase
    .from(DB.POSTS.TABLE)
    .delete()
    .in("id", unique);

  if (error) throw error;
}
