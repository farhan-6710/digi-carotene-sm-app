import { DB } from "@/services/db";
import { mapPost } from "@/services/growth/pastPostMappers";
import { supabase } from "@/services/supabaseClient";

function applyDateRange(query, range) {
  let next = query;
  if (range.from) {
    next = next.gte("created_at", `${range.from}T00:00:00.000Z`);
  }
  if (range.to) {
    next = next.lte("created_at", `${range.to}T23:59:59.999Z`);
  }
  return next;
}

export async function fetchPastPostsForProfile(profileId, range = {}) {
  const base = supabase
    .from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE)
    .select(DB.GROWTH_ORGANIC_POSTS_METRICS.SELECT)
    .eq("account_id", profileId)
    .order("created_at", { ascending: false });

  const { data, error } = await applyDateRange(base, range);
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapPost);
}

export async function fetchPastPostById(id) {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE)
    .select(DB.GROWTH_ORGANIC_POSTS_METRICS.SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapPost(data) : null;
}

export async function fetchPastPostNeighborIds(post) {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE)
    .select("id")
    .eq("account_id", post.accountId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  const ids = (data ?? []).map((row) =>
    String(row.id),
  );
  const index = ids.indexOf(post.id);

  return {
    previousPostId: index > 0 ? ids[index - 1] : null,
    nextPostId:
      index >= 0 && index < ids.length - 1 ? ids[index + 1] : null,
  };
}
