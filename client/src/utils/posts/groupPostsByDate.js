import { comparePostTimes } from "@/utils/posts/postTimeUtils";

// The posts of each day, earliest first: { "2026-12-31": [post, post] }
export function groupPostsByDate(posts) {
  const inOrder = [...posts].sort((a, b) => comparePostTimes(a.to_be_posted_time, b.to_be_posted_time));
  const postsByDate = {};
  for (const post of inOrder) {
    postsByDate[post.to_be_posted_date] ??= [];
    postsByDate[post.to_be_posted_date].push(post);
  }
  return postsByDate;
}
