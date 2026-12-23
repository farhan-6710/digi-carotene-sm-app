import { useState } from "react";

import { POST_STATUS_SELECT_ALL } from "@/constants/posts/postStatusSelect";

// The status filter above a list of posts, and the posts that match it
export function useProjectPostsFilters(posts) {
  const [statusFilter, setStatusFilter] = useState(POST_STATUS_SELECT_ALL);
  const filteredPosts =
    statusFilter === POST_STATUS_SELECT_ALL ? posts : posts.filter((post) => post.status === statusFilter);

  return { filteredPosts, statusFilter, setStatusFilter };
}
