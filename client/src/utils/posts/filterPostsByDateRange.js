import { serializeUrlDate } from "@/utils/shared/urlDateParams";

export function filterPostsByDateRange(posts, range) {
  const from = serializeUrlDate(range.from);
  const to = serializeUrlDate(range.to);

  return posts.filter(
    (post) => post.to_be_posted_date >= from && post.to_be_posted_date <= to,
  );
}
