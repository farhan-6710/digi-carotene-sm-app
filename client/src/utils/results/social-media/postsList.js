import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The posts in this order: "newest", or a number such as "reach" with the highest first
export function sortPosts(posts, order) {
  return posts.toSorted((a, b) => {
    const newestFirst = b.postedAt.localeCompare(a.postedAt);
    return order === "newest" ? newestFirst : b[order] - a[order] || newestFirst;
  });
}

// The posts of one format whose caption has the search text. format: "all" for every format
export function filterPosts(posts, { search, format }) {
  return posts.filter(
    (post) => (format === "all" || post.mediaType === format) && matchesTableSearch(search, [post.caption]),
  );
}
