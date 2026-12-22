import { QueryClient } from "@tanstack/react-query";
import { expect, test } from "vitest";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { refreshProjects } from "@/utils/projects/refreshProjects";

test("a change also refreshes the lists of one client, the dashboard, Analytics and reports", async () => {
  for (const [refresh, keys] of [
    [refreshPosts, [
      QUERY_KEYS.CLIENT_POSTS("c1"),
      QUERY_KEYS.ALL_POSTS,
      QUERY_KEYS.TODAYS_POSTS("2026-12-22"),
      QUERY_KEYS.POSTED_POSTS(2026, 12),
      QUERY_KEYS.REPORT_POSTS("2026-12-01", "2026-12-31"),
    ]],
    [refreshProductionPlans, [QUERY_KEYS.CLIENT_PRODUCTION_PLANS("c1")]],
    [
      refreshProjects,
      [
        QUERY_KEYS.ALL_SM_PROJECTS,
        QUERY_KEYS.CLIENT_SM_PROJECTS("c1"),
        QUERY_KEYS.CLIENT_DEV_PROJECTS("c1"),
        QUERY_KEYS.CLIENT_OTHER_PROJECTS("c1"),
      ],
    ],
  ]) {
    const queryClient = new QueryClient();
    for (const queryKey of keys) queryClient.setQueryData(queryKey, []);
    await refresh(queryClient);
    for (const queryKey of keys) expect(queryClient.getQueryState(queryKey).isInvalidated).toBe(true);
  }
});
