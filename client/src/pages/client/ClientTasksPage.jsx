import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ClientTasksTable } from "@/components/client-portal/ClientTasksTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { TableFilters } from "@/components/shared/TableFilters";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { TaskSortSelect } from "@/components/tasks/TaskSortSelect";
import { CLIENT_LIST_PARAM, CLIENT_TASKS_CHOICES } from "@/constants/client-portal/listChoices";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { DEFAULT_TASK_SORT, TASK_SORT_PARAM, TASK_SORTS } from "@/constants/tasks/taskSort";
import { useAuth } from "@/hooks/auth/useAuth";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchClientTasks } from "@/services/tasks/taskPageService";
import { groupClientTasks } from "@/utils/client-portal/clientTasks";
import { filterClientTasks } from "@/utils/tasks/taskListUtils";

const SHOW_VALUES = CLIENT_TASKS_CHOICES.map(({ id }) => id);
const EMPTY_MESSAGES = {
  open: "No open tasks. You see them here when we work on something with you.",
  waiting: "Nothing waits for your answer.",
  closed: "No finished tasks yet.",
};

// The tasks of the signed-in client, view only. Those that wait for them stand first and are orange
export function ClientTasksPage() {
  const { clientId } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [show, setShow] = useUrlParam(CLIENT_LIST_PARAM, "open", SHOW_VALUES);
  const [sort, setSort] = useUrlParam(TASK_SORT_PARAM, DEFAULT_TASK_SORT, TASK_SORTS);

  // Fetch the tasks using the tasks API
  const tasksQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT_TASKS, queryFn: fetchClientTasks });
  const matches = filterClientTasks(tasksQuery.data ?? [], { statusFilter: "all", searchQuery, sort });
  const groups = groupClientTasks(matches, clientId);
  const choices = CLIENT_TASKS_CHOICES.map((choice) => ({
    ...choice,
    count: tasksQuery.data ? groups[choice.id].length : undefined,
  }));
  const isSearching = searchQuery.trim() !== "";

  return (
    <PageLayout
      heading="Tasks"
      description="Tasks that are “Waiting for you” need your answer. We do all the others: you see them so that you know what happens."
      error={tasksQuery.error?.message}
      onRetry={() => void tasksQuery.refetch()}
    >
      {tasksQuery.isLoadingError ? null : (
        <>
          <ViewSwitch label="Show" items={choices} value={show} onChange={setShow} />
          {/* Tall enough that a short list does not move the switch on a scrolled page */}
          <TabFadeIn tab={show} className="min-h-dvh">
            <ClientTasksTable
              title="Tasks"
              tasks={groups[show]}
              isLoading={tasksQuery.isPending}
              emptyPicture={isSearching ? "nothing-found" : show === "closed" ? "no-tasks" : "all-caught-up"}
              emptyMessage={isSearching ? "No tasks match this search." : EMPTY_MESSAGES[show]}
              filters={
                <TableFilters
                  activeCount={sort === DEFAULT_TASK_SORT ? 0 : 1}
                  search={
                    <TableSearchInput
                      value={searchQuery}
                      onChange={setSearchQuery}
                      placeholder="Search tasks"
                      disabled={tasksQuery.isPending}
                    />
                  }
                >
                  <TaskSortSelect value={sort} onChange={setSort} disabled={tasksQuery.isPending} />
                </TableFilters>
              }
            />
          </TabFadeIn>
        </>
      )}
    </PageLayout>
  );
}
