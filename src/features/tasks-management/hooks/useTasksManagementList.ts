import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { DEFAULT_TASK_VIEW, TASK_VIEW_PARAM, TASK_VIEWS } from "@/features/tasks-management/constants/taskBoard";
import { TASK_CLIENT_FILTER_PARAM, TASKS_ALL_CLIENTS } from "@/features/tasks-management/constants/taskClientFilter";
import { TASK_PROJECT_FILTER_PARAM, TASKS_ALL_PROJECTS } from "@/features/tasks-management/constants/taskProjectFilter";
import { DEFAULT_TASK_SORT, TASK_SORT_PARAM, TASK_SORTS } from "@/features/tasks-management/constants/taskSort";
import {
  DEFAULT_TASK_STATUS_FILTER,
  TASK_STATUS_FILTER_PARAM,
  TASK_STATUS_FILTERS,
} from "@/features/tasks-management/constants/taskStatusFilter";
import { DEFAULT_TASK_TAB, TASK_TAB_PARAM, TASK_TABS } from "@/features/tasks-management/constants/taskTabs";
import { TASK_DUE_FILTERS, TASK_FILTER_PARAMS } from "@/features/tasks-management/constants/taskFilters";
import type { TaskFilters } from "@/features/tasks-management/types/taskFilters";
import { filterTasksByFilters, splitList } from "@/features/tasks-management/utils/taskFilters";
import { useTasksQuery } from "@/features/tasks-management/hooks/useTasksQuery";
import { buildTaskClientFilterOptions, filterTasksByClient } from "@/features/tasks-management/utils/taskClientFilterUtils";
import { buildTaskProjectFilterOptions } from "@/features/tasks-management/utils/taskProjectFilterUtils";
import { filterTasksList } from "@/features/tasks-management/utils/taskListUtils";
import { useDirectoryBulkDelete } from "@/shared/hooks/useDirectoryBulkDelete";
import { useDirectoryBulkSelection } from "@/shared/hooks/useDirectoryBulkSelection";
import { useUrlParam } from "@/shared/hooks/useUrlParam";
import { deleteTasksByIds } from "@/services/tasks/taskMutationsService";

/** Filters, sort, search and bulk selection for the tasks management page. */
export function useTasksManagementList() {
  const { teamMemberId } = useAuth();
  const { tasks, isLoading, error, setError, reload } = useTasksQuery();
  const [view, setView] = useUrlParam(TASK_VIEW_PARAM, DEFAULT_TASK_VIEW, TASK_VIEWS);
  const [tab, setTab] = useUrlParam(TASK_TAB_PARAM, DEFAULT_TASK_TAB, TASK_TABS);
  const [sort, setSort] = useUrlParam(TASK_SORT_PARAM, DEFAULT_TASK_SORT, TASK_SORTS);
  const [statusFilter, setStatusFilter] = useUrlParam(
    TASK_STATUS_FILTER_PARAM,
    DEFAULT_TASK_STATUS_FILTER,
    TASK_STATUS_FILTERS,
  );
  const [clientFilter, setClientFilter] = useUrlParam<string>(TASK_CLIENT_FILTER_PARAM, TASKS_ALL_CLIENTS);
  const [projectFilter, setProjectFilter] = useUrlParam<string>(TASK_PROJECT_FILTER_PARAM, TASKS_ALL_PROJECTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [assignee, setAssignee] = useUrlParam<string>(TASK_FILTER_PARAMS.assignee, "");
  const [reviewer, setReviewer] = useUrlParam<string>(TASK_FILTER_PARAMS.reviewer, "");
  const [raisedBy, setRaisedBy] = useUrlParam<string>(TASK_FILTER_PARAMS.raisedBy, "");
  const [priority, setPriority] = useUrlParam<string>(TASK_FILTER_PARAMS.priority, "");
  const [due, setDue] = useUrlParam<string>(TASK_FILTER_PARAMS.due, "");

  const advancedFilters = useMemo<TaskFilters>(
    () => ({
      assignees: splitList(assignee),
      reviewers: splitList(reviewer),
      raisedBy: splitList(raisedBy),
      priorities: splitList(priority),
      due: TASK_DUE_FILTERS.find((id) => id === due) ?? "",
    }),
    [assignee, due, priority, raisedBy, reviewer],
  );
  const setAdvancedFilters = useCallback(
    (next: TaskFilters) => {
      setAssignee(next.assignees.join(","));
      setReviewer(next.reviewers.join(","));
      setRaisedBy(next.raisedBy.join(","));
      setPriority(next.priorities.join(","));
      setDue(next.due);
    },
    [setAssignee, setDue, setPriority, setRaisedBy, setReviewer],
  );

  const clientOptions = useMemo(
    () => buildTaskClientFilterOptions(tasks),
    [tasks],
  );
  const projectOptions = useMemo(
    () => buildTaskProjectFilterOptions(filterTasksByClient(tasks, clientFilter)),
    [tasks, clientFilter],
  );

  useEffect(() => {
    if (projectFilter === TASKS_ALL_PROJECTS) return;
    if (!projectOptions.some((option) => option.value === projectFilter)) {
      setProjectFilter(TASKS_ALL_PROJECTS);
    }
  }, [projectFilter, projectOptions, setProjectFilter]);

  const filteredTasks = useMemo(
    () =>
      filterTasksByFilters(filterTasksList(tasks, {
        tab,
        teamMemberId,
        clientFilter,
        projectFilter,
        statusFilter,
        searchQuery,
        sort,
      }), advancedFilters, teamMemberId, new Date()),
    [tasks, tab, teamMemberId, sort, searchQuery, statusFilter, clientFilter, projectFilter, advancedFilters],
  );

  const filteredIds = useMemo(
    () => filteredTasks.map((task) => task.id),
    [filteredTasks],
  );
  const bulk = useDirectoryBulkSelection(filteredIds);
  const deleteByIds = useCallback((ids: string[]) => deleteTasksByIds(ids), []);
  const { isDeleting, runBulkDelete } = useDirectoryBulkDelete({
    deleteByIds,
    reload,
    clearSelection: bulk.clear,
    successMessage: "Selected tasks deleted.",
  });

  return {
    isLoading, error, setError, reload, filteredTasks, clientOptions, projectOptions,
    view, setView, tab, setTab, sort, setSort, statusFilter, setStatusFilter,
    clientFilter, setClientFilter, projectFilter, setProjectFilter,
    advancedFilters, setAdvancedFilters, searchQuery, setSearchQuery, bulk, isDeleting, runBulkDelete,
  };
}
