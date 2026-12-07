
import type {
  AnalyticsResolvedDateRange } from "@/features/analytics/types/types";
import type { Post } from "@/features/posts-management/types/types";
import { serializeUrlDate } from "@/shared/utils/urlDateParams";

export function filterPostsByDateRange(
  posts: Post[],
  range: AnalyticsResolvedDateRange,
): Post[] {
  const from = serializeUrlDate(range.from);
  const to = serializeUrlDate(range.to);

  return posts.filter(
    (post) => post.to_be_posted_date >= from && post.to_be_posted_date <= to,
  );
}
