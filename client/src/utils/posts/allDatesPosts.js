import { isPostLate } from "@/utils/dashboard/isPostLate";

// Of the posts that the Dashboard loads: the late ones, or those with suggested changes. The oldest first
export function getAllDatesPosts(posts, show, now = new Date()) {
  const isShown = show === "late" ? (post) => isPostLate(post, now) : (post) => post.status === "changes_suggested";
  return posts.filter(isShown).toSorted((a, b) => a.to_be_posted_date.localeCompare(b.to_be_posted_date));
}
