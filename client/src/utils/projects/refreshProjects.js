import { QUERY_KEYS } from "@/constants/shared/queryKeys";

// After a project or its team has changed: refresh the project pages, also of clients, and the team member pages that
// show it. Done when what is on the screen is loaded again
export function refreshProjects(queryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROJECTS }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ALL_TEAM_MEMBER_WORK }),
  ]);
}
