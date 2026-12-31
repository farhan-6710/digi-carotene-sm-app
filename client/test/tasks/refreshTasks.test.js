import { QueryClient } from "@tanstack/react-query";
import { expect, test } from "vitest";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

test("a change of a task refreshes every list, the open task and its parts, and the client portal", async () => {
  const keys = [
    QUERY_KEYS.ALL_TASKS, QUERY_KEYS.PROJECT_TASKS("p1"), QUERY_KEYS.MY_TASKS("m1"), QUERY_KEYS.NEEDS_ATTENTION,
    QUERY_KEYS.CLIENT_TASKS,
    QUERY_KEYS.TASK("DC-12"), QUERY_KEYS.SUBTASKS("t1"), QUERY_KEYS.TASK_COMMENTS("t1"), QUERY_KEYS.TASK_FILES("t1"),
    QUERY_KEYS.UNREAD_COMMENTS_OF(["t1"]), QUERY_KEYS.TASK_DEPENDENCIES("t1"), QUERY_KEYS.TASK_KEYS(["DC-12"]),
  ];
  const queryClient = new QueryClient();
  for (const queryKey of keys) queryClient.setQueryData(queryKey, []);
  await refreshTasks(queryClient);
  for (const queryKey of keys) expect(queryClient.getQueryState(queryKey).isInvalidated, queryKey).toBe(true);
});
