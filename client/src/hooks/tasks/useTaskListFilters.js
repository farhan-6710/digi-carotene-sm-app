import { useCallback, useState } from "react";

import { DEFAULT_TASK_VIEW, TASK_VIEW_PARAM, TASK_VIEWS } from "@/constants/tasks/taskBoard";
import { TASK_CLIENT_FILTER_PARAM, TASKS_ALL_CLIENTS } from "@/constants/tasks/taskClientFilter";
import { TASK_PROJECT_FILTER_PARAM, TASKS_ALL_PROJECTS } from "@/constants/tasks/taskProjectFilter";
import { DEFAULT_TASK_SORT, TASK_SORT_PARAM, TASK_SORTS } from "@/constants/tasks/taskSort";
import { DEFAULT_TASK_STATUS_FILTER, TASK_STATUS_FILTER_PARAM, TASK_STATUS_FILTERS } from "@/constants/tasks/taskStatusFilter";
import { DEFAULT_TASK_TAB, TASK_TAB_PARAM, TASK_TABS } from "@/constants/tasks/taskTabs";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { useTaskAdvancedFilters } from "@/hooks/tasks/useTaskAdvancedFilters";

// The filters, the sort and List or Board of All tasks and My Tasks. All but the search text live in the address,
// so a link and a saved view keep them
export function useTaskListFilters() {
  const [view, setView] = useUrlParam(TASK_VIEW_PARAM, DEFAULT_TASK_VIEW, TASK_VIEWS);
  const [tab, setTab] = useUrlParam(TASK_TAB_PARAM, DEFAULT_TASK_TAB, TASK_TABS);
  const [sort, setSort] = useUrlParam(TASK_SORT_PARAM, DEFAULT_TASK_SORT, TASK_SORTS);
  const [statusFilter, setStatusFilter] = useUrlParam(TASK_STATUS_FILTER_PARAM, DEFAULT_TASK_STATUS_FILTER, TASK_STATUS_FILTERS);
  const [clientFilter, setClientFilter] = useUrlParam(TASK_CLIENT_FILTER_PARAM, TASKS_ALL_CLIENTS);
  const [projectFilter, setProjectFilter] = useUrlParam(TASK_PROJECT_FILTER_PARAM, TASKS_ALL_PROJECTS);
  const [searchQuery, setSearchQuery] = useState("");
  const { advancedFilters, setAdvancedFilters, clearUrlFilters } = useTaskAdvancedFilters();

  const clearFilters = useCallback(() => {
    setSearchQuery("");
    clearUrlFilters();
  }, [clearUrlFilters]);

  return {
    view, setView, tab, setTab, sort, setSort, statusFilter, setStatusFilter,
    clientFilter, setClientFilter, projectFilter, setProjectFilter,
    advancedFilters, setAdvancedFilters, searchQuery, setSearchQuery, clearFilters,
  };
}
