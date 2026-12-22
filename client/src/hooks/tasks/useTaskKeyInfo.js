import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { findTasksByKey } from "@/services/tasks/taskPageService";

const NONE = {};
const byKey = (tasks) => Object.fromEntries(tasks.map((task) => [task.key, task]));

// The title and status of all task keys in a chat: { "DC-12": task }. A key that is missing here stays a plain link,
// such as when the tasks could not be loaded. A new key in the chat keeps the others on screen while it loads
export function useTaskKeyInfo(keys) {
  const { data } = useQuery({
    queryKey: QUERY_KEYS.TASK_KEYS(keys),
    queryFn: () => findTasksByKey(keys),
    select: byKey,
    enabled: keys.length > 0,
    placeholderData: keepPreviousData,
  });
  return data ?? NONE;
}
