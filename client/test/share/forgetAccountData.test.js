import { expect, test } from "vitest";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { forgetAccountData, queryClient } from "@/lib/queryClient";

test("signing out forgets everything of the account, but not a shared page that is loading", async () => {
  queryClient.setQueryData(QUERY_KEYS.PROFILE, { id: "u1" });
  queryClient.setQueryData(QUERY_KEYS.SM_PROJECT("p1"), { project_name: "Launch" });
  const loading = queryClient.fetchQuery({
    queryKey: QUERY_KEYS.SHARED_PROJECT("abc"),
    queryFn: async () => ({ posts: [] }),
  });

  forgetAccountData();

  expect(await loading).toEqual({ posts: [] });
  expect(queryClient.getQueryCache().getAll().map((query) => query.queryKey)).toEqual([
    QUERY_KEYS.SHARED_PROJECT("abc"),
  ]);
});
