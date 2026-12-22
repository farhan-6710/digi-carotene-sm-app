import { getPostStatusUpdateFields } from "@/features/posts-management/utils/postStatusUtils";
import { DB } from "@/services/db";
import { mapPostRow, toNewPostColumns, toPostColumns } from "@/services/posts/postMappers";
import { supabase } from "@/services/supabaseClient";

export async function createPost(input) {
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .insert(toNewPostColumns(input))
    .select(DB.POSTS.SELECT)
    .single();
  if (error) throw error;
  return mapPostRow(data);
}

export async function updatePost(postId, input) {
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .update(toPostColumns(input))
    .eq("id", postId)
    .select(DB.POSTS.SELECT)
    .single();
  if (error) throw error;
  return mapPostRow(data);
}

/** Moving to "posted" stamps the posted date/time; other statuses clear it. */
export async function updatePostStatus(postId, status) {
  const { postedDate, postedTime } = getPostStatusUpdateFields(status);
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .update({ status, posted_date: postedDate, posted_time: postedTime })
    .eq("id", postId)
    .select(DB.POSTS.SELECT)
    .single();
  if (error) throw error;
  return mapPostRow(data);
}

export async function deletePost(postId) {
  const { error } = await supabase.from(DB.POSTS.TABLE).delete().eq("id", postId);
  if (error) throw error;
}

export async function deletePostsByIds(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;
  const { error } = await supabase.from(DB.POSTS.TABLE).delete().in("id", unique);
  if (error) throw error;
}
