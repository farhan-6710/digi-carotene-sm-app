import { toIsoDay } from "@/utils/shared/isoDay";

export function filterPostsByDateRange(posts, range) {
  const from = toIsoDay(range.from);
  const to = toIsoDay(range.to);

  return posts.filter(
    (post) => post.to_be_posted_date >= from && post.to_be_posted_date <= to,
  );
}
