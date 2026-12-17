import { useMemo, useState } from "react";

import { ClientTasksTable } from "@/features/client-portal/components/ClientTasksTable";
import { useClientTasksQuery } from "@/features/client-portal/hooks/useClientTasksQuery";
import { DEFAULT_TASK_SORT, TASK_SORT_PARAM, TASK_SORTS } from "@/features/tasks-management/constants/taskSort";
import {
  DEFAULT_TASK_STATUS_FILTER,
  TASK_STATUS_FILTER_PARAM,
  TASK_STATUS_FILTERS,
} from "@/features/tasks-management/constants/taskStatusFilter";
import { filterClientTasks } from "@/features/tasks-management/utils/taskListUtils";
import { PageShell } from "@/shared/components/PageShell";
import { BRAND } from "@/shared/constants/brand";
import { useUrlParam } from "@/shared/hooks/useUrlParam";

export function ClientTasksPage() {
  const { tasks, isLoading, error } = useClientTasksQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useUrlParam(TASK_SORT_PARAM, DEFAULT_TASK_SORT, TASK_SORTS);
  const [statusFilter, setStatusFilter] = useUrlParam(
    TASK_STATUS_FILTER_PARAM,
    DEFAULT_TASK_STATUS_FILTER,
    TASK_STATUS_FILTERS,
  );

  const filteredTasks = useMemo(
    () => filterClientTasks(tasks, { statusFilter, searchQuery, sort }),
    [searchQuery, sort, statusFilter, tasks],
  );

  return (
    <PageShell
      heading="Task Management"
      description={`See requests from the ${BRAND.name} team and reply in chat.`}
      error={error && !isLoading ? error : null}
    >
      {error && tasks.length === 0 ? null : (
        <ClientTasksTable
          tasks={filteredTasks}
          isLoading={isLoading}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          sort={sort}
          onSortChange={setSort}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />
      )}
    </PageShell>
  );
}
