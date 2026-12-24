import { QUERY_KEYS } from "@/constants/shared/queryKeys";

// After a post or a post approval has changed: refresh the pages with posts, the project pages, which show their
// posts too, and the posts to approve with the bell. Done when what is on the screen is loaded again
export function refreshPosts(queryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.POSTS }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SM_PROJECTS }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.POST_APPROVALS }),
  ]);
}
