import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ClientTasksTable } from "@/components/client-portal/ClientTasksTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { BRAND } from "@/constants/shared/brand";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { DEFAULT_TASK_SORT, TASK_SORT_PARAM, TASK_SORTS } from "@/constants/tasks/taskSort";
import {
  DEFAULT_TASK_STATUS_FILTER,
  TASK_STATUS_FILTER_PARAM,
  TASK_STATUS_FILTERS,
} from "@/constants/tasks/taskStatusFilter";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchClientTasks } from "@/services/tasks/taskPageService";
import { filterClientTasks } from "@/utils/tasks/taskListUtils";

const NO_TASKS = [];

// The tasks of the signed-in client, view only
export function ClientTasksPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useUrlParam(TASK_SORT_PARAM, DEFAULT_TASK_SORT, TASK_SORTS);
  const [statusFilter, setStatusFilter] = useUrlParam(
    TASK_STATUS_FILTER_PARAM,
    DEFAULT_TASK_STATUS_FILTER,
    TASK_STATUS_FILTERS,
  );

  // Fetch the tasks using the tasks API
  const tasksQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT_TASKS, queryFn: fetchClientTasks });
  const tasks = tasksQuery.data ?? NO_TASKS;
  const filteredTasks = useMemo(
    () => filterClientTasks(tasks, { statusFilter, searchQuery, sort }),
    [searchQuery, sort, statusFilter, tasks],
  );

  return (
    <PageLayout
      heading="Task Management"
      description={`See requests from the ${BRAND.name} team and reply in chat.`}
      error={tasksQuery.error?.message}
      onRetry={() => void tasksQuery.refetch()}
    >
      {tasksQuery.isLoadingError ? null : (
        <ClientTasksTable
          tasks={filteredTasks}
          isLoading={tasksQuery.isPending}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          sort={sort}
          onSortChange={setSort}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />
      )}
    </PageLayout>
  );
}
