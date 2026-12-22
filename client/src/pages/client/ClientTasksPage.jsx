import { useMemo, useState } from "react";

import { ClientTasksTable } from "@/components/client-portal/ClientTasksTable";
import { useClientTasksQuery } from "@/hooks/client-portal/useClientTasksQuery";
import { DEFAULT_TASK_SORT, TASK_SORT_PARAM, TASK_SORTS } from "@/constants/tasks/taskSort";
import {
  DEFAULT_TASK_STATUS_FILTER,
  TASK_STATUS_FILTER_PARAM,
  TASK_STATUS_FILTERS,
} from "@/constants/tasks/taskStatusFilter";
import { filterClientTasks } from "@/utils/tasks/taskListUtils";
import { PageLayout } from "@/components/layout/PageLayout";
import { BRAND } from "@/constants/shared/brand";
import { useUrlParam } from "@/hooks/shared/useUrlParam";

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
    <PageLayout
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
    </PageLayout>
  );
}
