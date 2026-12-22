import { QUERY_KEYS } from "@/constants/shared/queryKeys";

// After a production plan or its contents have changed: refresh the plan pages, and the client and team member pages
// that show plans. Done when what is on the screen is loaded again
export function refreshProductionPlans(queryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTION_PLANS }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ALL_CLIENT_WORK }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ALL_TEAM_MEMBER_WORK }),
  ]);
}
