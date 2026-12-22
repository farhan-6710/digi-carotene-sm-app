import { format, lastDayOfMonth, startOfMonth } from "date-fns";

import { DB } from "@/services/db";
import { mapPostRow, mapPostRows } from "@/services/posts/postMappers";
import { supabase } from "@/services/supabaseClient";

const POSTS_PAGE_SIZE = 1000;
const ASC = { ascending: true };

const selectPosts = () => supabase.from(DB.POSTS.TABLE).select(DB.POSTS.SELECT);

/** First and last day of a month as yyyy-MM-dd. */
function monthBounds(year, month) {
  const monthStart = startOfMonth(new Date(year, month - 1, 1));
  return { start: format(monthStart, "yyyy-MM-dd"), end: format(lastDayOfMonth(monthStart), "yyyy-MM-dd") };
}

/**
 * Every post, paged past Supabase's 1,000-row cap. Dashboard and Analytics both
 * count from this list by `to_be_posted_date` (filterPostsByDateRange).
 */
export async function fetchAllPosts() {
  const posts = [];
  for (let from = 0; ; from += POSTS_PAGE_SIZE) {
    const { data, error } = await selectPosts()
      .order("to_be_posted_date", ASC)
      .order("to_be_posted_time", ASC)
      .order("id", ASC)
      .range(from, from + POSTS_PAGE_SIZE - 1);
    if (error) throw error;
    posts.push(...mapPostRows(data ?? []));
    if (!data || data.length < POSTS_PAGE_SIZE) return posts;
  }
}

export async function fetchPostsForMonth(
  year,
  month,
  /** When set, only posts on these projects. Empty array → no posts. Omit/null → all. */
  projectIds,
) {
  if (projectIds && projectIds.length === 0) return [];
  const { start, end } = monthBounds(year, month);
  let query = selectPosts().gte("to_be_posted_date", start).lte("to_be_posted_date", end);
  if (projectIds) query = query.in("project_id", projectIds);
  const { data, error } = await query.order("to_be_posted_date", ASC).order("to_be_posted_time", ASC);
  if (error) throw error;
  return mapPostRows(data ?? []);
}

/** Posted posts whose schedule day (`to_be_posted_date`) falls in the month. */
export async function fetchPostedPostsForMonth(year, month) {
  const { start, end } = monthBounds(year, month);
  const { data, error } = await selectPosts()
    .eq("status", "posted")
    .gte("to_be_posted_date", start)
    .lte("to_be_posted_date", end)
    .order("to_be_posted_date", ASC)
    .order("to_be_posted_time", ASC);
  if (error) throw error;
  return mapPostRows(data ?? []);
}

async function fetchPostsForProjectIds(projectIds) {
  if (projectIds.length === 0) return [];
  const { data, error } = await selectPosts()
    .in("project_id", projectIds)
    .order("to_be_posted_date", ASC)
    .order("to_be_posted_time", ASC);
  if (error) throw error;
  return mapPostRows(data ?? []);
}

export async function fetchPostsForProjectId(projectId) {
  const { data, error } = await selectPosts()
    .eq("project_id", projectId)
    .order("to_be_posted_date", ASC)
    .order("to_be_posted_time", ASC);
  if (error) throw error;
  return mapPostRows(data ?? []);
}

export async function fetchPostsForClientId(clientId) {
  const { data, error } = await supabase.from(DB.PROJECTS.TABLE).select("id").eq("client_id", clientId);
  if (error) throw error;
  return fetchPostsForProjectIds((data ?? []).map((row) => row.id));
}

export async function fetchPostsForDate(
  date,
  /** When set, only posts on these projects. Empty array → no posts. Omit/null → all. */
  projectIds,
) {
  if (projectIds && projectIds.length === 0) return [];
  let query = selectPosts().eq("to_be_posted_date", date);
  if (projectIds) query = query.in("project_id", projectIds);
  const { data, error } = await query.order("to_be_posted_time", ASC);
  if (error) throw error;
  return mapPostRows(data ?? []);
}

export function fetchTodayPosts() {
  return fetchPostsForDate(format(new Date(), "yyyy-MM-dd"));
}

/** Posts still in editing, earliest first. */
export async function fetchNotPostedPosts(limit) {
  let query = selectPosts().eq("status", "editing").order("to_be_posted_date", ASC).order("to_be_posted_time", ASC);
  if (limit !== undefined) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return mapPostRows(data ?? []);
}

export async function fetchPostById(postId) {
  const { data, error } = await selectPosts().eq("id", postId).maybeSingle();
  if (error) throw error;
  return data ? mapPostRow(data) : null;
}
