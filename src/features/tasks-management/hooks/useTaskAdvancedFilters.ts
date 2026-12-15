import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

import { TASK_CLIENT_FILTER_PARAM } from "@/features/tasks-management/constants/taskClientFilter";
import { TASK_DUE_FILTERS, TASK_FILTER_PARAMS } from "@/features/tasks-management/constants/taskFilters";
import { TASK_PROJECT_FILTER_PARAM } from "@/features/tasks-management/constants/taskProjectFilter";
import { TASK_STATUS_FILTER_PARAM } from "@/features/tasks-management/constants/taskStatusFilter";
import { TASK_TAB_PARAM } from "@/features/tasks-management/constants/taskTabs";
import type { TaskFilters } from "@/features/tasks-management/types/taskFilters";
import { splitList } from "@/features/tasks-management/utils/taskFilters";
import { withUrlParams } from "@/shared/utils/urlParamUtils";

const { assignee, reviewer, raisedBy, priority, due } = TASK_FILTER_PARAMS;
const ALL_FILTER_PARAMS = [TASK_STATUS_FILTER_PARAM, TASK_CLIENT_FILTER_PARAM, TASK_PROJECT_FILTER_PARAM, TASK_TAB_PARAM, ...Object.values(TASK_FILTER_PARAMS)];

/** People, priority and due filters in the URL, written in one go; plus a reset of every filter. */
export function useTaskAdvancedFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const assignees = searchParams.get(assignee) ?? "";
  const reviewers = searchParams.get(reviewer) ?? "";
  const raisers = searchParams.get(raisedBy) ?? "";
  const priorities = searchParams.get(priority) ?? "";
  const dueId = searchParams.get(due) ?? "";

  const advancedFilters = useMemo<TaskFilters>(
    () => ({
      assignees: splitList(assignees),
      reviewers: splitList(reviewers),
      raisedBy: splitList(raisers),
      priorities: splitList(priorities),
      due: TASK_DUE_FILTERS.find((id) => id === dueId) ?? "",
    }),
    [assignees, reviewers, raisers, priorities, dueId],
  );

  const setAdvancedFilters = useCallback(
    (next: TaskFilters) =>
      setSearchParams(
        (prev) =>
          withUrlParams(prev, {
            [assignee]: next.assignees.join(","),
            [reviewer]: next.reviewers.join(","),
            [raisedBy]: next.raisedBy.join(","),
            [priority]: next.priorities.join(","),
            [due]: next.due,
          }),
        { replace: true },
      ),
    [setSearchParams],
  );

  const clearUrlFilters = useCallback(
    () => setSearchParams((prev) => withUrlParams(prev, Object.fromEntries(ALL_FILTER_PARAMS.map((name) => [name, ""]))), { replace: true }),
    [setSearchParams],
  );

  return { advancedFilters, setAdvancedFilters, clearUrlFilters };
}
