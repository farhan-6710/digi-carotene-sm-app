import { QUERY_KEYS } from "@/constants/shared/queryKeys";

// After a project or its team has changed: refresh the project pages, and the client and team member pages that show it
export function refreshProjects(queryClient) {
  queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROJECTS });
  queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ALL_CLIENT_WORK });
  queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ALL_TEAM_MEMBER_WORK });
}
