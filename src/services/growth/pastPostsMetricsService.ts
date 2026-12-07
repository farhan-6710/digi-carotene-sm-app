import type { PastPostMetric } from "@/features/growth-and-analytics/types/content";
import type { DateFilterQuery } from "@/features/growth-and-analytics/types/dateFilterQuery";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import { DB } from "@/services/db";
import { mapPost } from "@/services/growth/pastPostMappers";
import type { PostRow } from "@/services/growth/pastPostMappers";
import { supabase } from "@/services/supabaseClient";

function applyDateRange<T extends DateFilterQuery<T>>(
  query: T,
  range: GrowthDateRange,
): T {
  let next = query;
  if (range.from) {
    next = next.gte("created_at", `${range.from}T00:00:00.000Z`);
  }
  if (range.to) {
    next = next.lte("created_at", `${range.to}T23:59:59.999Z`);
  }
  return next;
}

export async function fetchPastPostsForProfile(
  profileId: string,
  range: GrowthDateRange = {},
): Promise<PastPostMetric[]> {
  const base = supabase
    .from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE)
    .select(DB.GROWTH_ORGANIC_POSTS_METRICS.SELECT)
    .eq("account_id", profileId)
    .order("created_at", { ascending: false });

  const { data, error } = await applyDateRange<typeof base>(base, range);
  if (error) throw new Error(error.message);
  return ((data ?? []) as PostRow[]).map(mapPost);
}

export async function fetchPastPostById(id: string): Promise<PastPostMetric | null> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE)
    .select(DB.GROWTH_ORGANIC_POSTS_METRICS.SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapPost(data as PostRow) : null;
}

export async function fetchPastPostNeighborIds(
  post: Pick<PastPostMetric, "id" | "accountId">,
): Promise<{ previousPostId: string | null; nextPostId: string | null }> {
  const { data, error } = await supabase
    .from(DB.GROWTH_ORGANIC_POSTS_METRICS.TABLE)
    .select("id")
    .eq("account_id", post.accountId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  const ids = ((data ?? []) as Array<{ id: string | number }>).map((row) =>
    String(row.id),
  );
  const index = ids.indexOf(post.id);

  return {
    previousPostId: index > 0 ? ids[index - 1] : null,
    nextPostId:
      index >= 0 && index < ids.length - 1 ? ids[index + 1] : null,
  };
}
