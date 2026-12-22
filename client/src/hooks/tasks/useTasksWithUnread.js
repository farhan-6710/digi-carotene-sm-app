import { useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchUnreadCounts } from "@/services/tasks/taskCommentsService";

// The tasks of All tasks and My Tasks, each with `unread`: how many comments the member has not read
export function useTasksWithUnread(tasks) {
  // Sorted, so another order of the same tasks does not load the numbers again
  const ids = useMemo(() => tasks.map((task) => task.id).sort(), [tasks]);

  // Fetch the unread numbers of all these tasks at once. When that fails, no number is shown
  const { data, isError } = useQuery({
    queryKey: QUERY_KEYS.UNREAD_COMMENTS_OF(ids),
    queryFn: () => fetchUnreadCounts(ids),
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
  });

  return useMemo(
    () => tasks.map((task) => ({ ...task, unread: isError ? 0 : (data?.[task.id] ?? 0) })),
    [tasks, data, isError],
  );
}
