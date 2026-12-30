import { useState } from "react";

import { ALL_POST_STATUSES } from "@/constants/posts/postStatusFilter";

// The status filter above a list of posts, and the posts that match it
export function useProjectPostsFilters(posts) {
  const [statusFilter, setStatusFilter] = useState(ALL_POST_STATUSES);
  const filteredPosts =
    statusFilter === ALL_POST_STATUSES ? posts : posts.filter((post) => post.status === statusFilter);

  return { filteredPosts, statusFilter, setStatusFilter };
}
