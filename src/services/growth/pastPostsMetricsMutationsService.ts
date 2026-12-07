import { DB } from "@/services/db";
import type { PastPostInsert } from "@/services/growth/pastPostMappers";
import { supabase } from "@/services/supabaseClient";

export async function replacePastPostsForProfile(
  profileId: string,
  posts: PastPostInsert[],
): Promise<void> {
  const { error: deleteError } = await supabase
    .from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE)
    .delete()
    .eq("account_id", profileId);

  if (deleteError) throw new Error(deleteError.message);
  if (posts.length === 0) return;

  const { error: insertError } = await supabase
    .from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE)
    .insert(
      posts.map((post) => ({
        account_id: profileId,
        post_id: post.postId,
        caption: post.caption,
        media_type: post.mediaType,
        created_at: post.createdAt,
        reach: post.reach,
        impressions: post.impressions,
        likes: post.likes,
        comments: post.comments,
        saves: post.saves,
        shares: post.shares,
        reposts: post.reposts,
        post_thumbnail: post.postThumbnail,
      })),
    );

  if (insertError) throw new Error(insertError.message);
}

export async function upsertPastPost(
  profileId: string,
  post: PastPostInsert,
): Promise<void> {
  const { error } = await supabase.from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE).upsert(
    {
      account_id: profileId,
      post_id: post.postId,
      caption: post.caption,
      media_type: post.mediaType,
      created_at: post.createdAt,
      reach: post.reach,
      impressions: post.impressions,
      likes: post.likes,
      comments: post.comments,
      saves: post.saves,
      shares: post.shares,
      reposts: post.reposts,
      post_thumbnail: post.postThumbnail,
    },
    { onConflict: "account_id,post_id" },
  );

  if (error) throw new Error(error.message);
}

export async function clearPastPostsForOrganicAccount(
  organicAccountId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_PROFILES.TABLE)
    .select("id")
    .eq("organic_account_id", organicAccountId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return;

  const { error: deleteError } = await supabase
    .from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE)
    .delete()
    .eq("account_id", (data as { id: string }).id);

  if (deleteError) throw new Error(deleteError.message);
}
