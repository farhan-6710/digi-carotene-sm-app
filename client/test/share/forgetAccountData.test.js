import { afterEach, expect, test, vi } from "vitest";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { forgetAccountData, queryClient } from "@/lib/queryClient";

afterEach(() => vi.unstubAllGlobals());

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

test("signing out removes the chats with Pulse from this tab, and nothing else", () => {
  const saved = { "digi-carotene-pulse-chats": "{}", other: "stays" };
  vi.stubGlobal("sessionStorage", { removeItem: (key) => delete saved[key] });
  forgetAccountData();
  expect(saved).toEqual({ other: "stays" });
});

test("a browser that blocks storage can still sign out", () => {
  vi.stubGlobal("sessionStorage", {
    removeItem: () => {
      throw new Error("blocked");
    },
  });
  expect(forgetAccountData).not.toThrow();
});
