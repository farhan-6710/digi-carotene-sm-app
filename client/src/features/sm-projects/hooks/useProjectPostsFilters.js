import { useMemo, useState } from "react";

import { POST_STATUS_SELECT_ALL } from "@/features/posts-management/constants/postStatusSelect";

export function useProjectPostsFilters(posts) {
  const [statusFilter, setStatusFilter] = useState(
    POST_STATUS_SELECT_ALL,
  );

  const filteredPosts = useMemo(() => {
    if (statusFilter === POST_STATUS_SELECT_ALL) {
      return posts;
    }
    return posts.filter((post) => post.status === statusFilter);
  }, [posts, statusFilter]);

  return {
    filteredPosts,
    statusFilter,
    setStatusFilter,
  };
}
