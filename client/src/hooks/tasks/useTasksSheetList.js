import { useMemo, useState } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { DEFAULT_TASK_SORT } from "@/constants/tasks/taskSort";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskStatusFilter";
import { DEFAULT_TASK_TAB } from "@/constants/tasks/taskTabs";
import { useTasksQuery } from "@/hooks/tasks/useTasksQuery";
import { filterTasksByTab } from "@/utils/tasks/taskAccessUtils";
import { sortTasks } from "@/utils/tasks/taskSortUtils";
import { filterTasksByStatus } from "@/utils/tasks/taskStatusFilterUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

export function useTasksSheetList() {
  const { teamMemberId } = useAuth();
  const { tasks, isLoading, error } = useTasksQuery();
  const [tab, setTab] = useState(DEFAULT_TASK_TAB);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTasks = useMemo(() => {
    const scoped = filterTasksByStatus(
      filterTasksByTab(tasks, tab, teamMemberId),
      DEFAULT_TASK_STATUS_FILTER,
    ).filter((task) =>
      matchesTableSearch(searchQuery, [
        task.title,
        task.description,
        task.projects?.project_name,
        task.client?.client_name,
        task.projects?.clients?.client_name,
        task.assigned_to?.member_name,
        task.status,
        task.priority,
      ]),
    );
    return sortTasks(scoped, DEFAULT_TASK_SORT);
  }, [searchQuery, tab, tasks, teamMemberId]);

  return {
    tasks: filteredTasks,
    isLoading,
    error,
    tab,
    setTab,
    searchQuery,
    setSearchQuery,
    hasSearch: Boolean(searchQuery.trim()),
  };
}
