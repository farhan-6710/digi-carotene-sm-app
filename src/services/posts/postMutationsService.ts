import type { CreatePostInput, UpdatePostInput } from "@/features/posts-management/types/postInputs";
import type { Post, StatusKey } from "@/features/posts-management/types/types";
import { getPostStatusUpdateFields } from "@/features/posts-management/utils/postStatusUtils";
import { DB } from "@/services/db";
import { mapPostRow, toNewPostColumns, toPostColumns, type PostRow } from "@/services/posts/postMappers";
import { supabase } from "@/services/supabaseClient";

export async function createPost(input: CreatePostInput): Promise<Post> {
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .insert(toNewPostColumns(input))
    .select(DB.POSTS.SELECT)
    .single();
  if (error) throw error;
  return mapPostRow(data as PostRow);
}

export async function updatePost(postId: string, input: UpdatePostInput): Promise<Post> {
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .update(toPostColumns(input))
    .eq("id", postId)
    .select(DB.POSTS.SELECT)
    .single();
  if (error) throw error;
  return mapPostRow(data as PostRow);
}

/** Moving to "posted" stamps the posted date/time; other statuses clear it. */
export async function updatePostStatus(postId: string, status: StatusKey): Promise<Post> {
  const { postedDate, postedTime } = getPostStatusUpdateFields(status);
  const { data, error } = await supabase
    .from(DB.POSTS.TABLE)
    .update({ status, posted_date: postedDate, posted_time: postedTime })
    .eq("id", postId)
    .select(DB.POSTS.SELECT)
    .single();
  if (error) throw error;
  return mapPostRow(data as PostRow);
}

export async function deletePost(postId: string): Promise<void> {
  const { error } = await supabase.from(DB.POSTS.TABLE).delete().eq("id", postId);
  if (error) throw error;
}

export async function deletePostsByIds(ids: string[]): Promise<void> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;
  const { error } = await supabase.from(DB.POSTS.TABLE).delete().in("id", unique);
  if (error) throw error;
}
