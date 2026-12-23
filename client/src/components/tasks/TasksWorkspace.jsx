import { useEffect, useMemo, useState } from "react";

import { PageLayout } from "@/components/layout/PageLayout";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { TaskDrawer } from "@/components/tasks/TaskDrawer";
import { TasksBoardView } from "@/components/tasks/TasksBoardView";
import { TasksFilterBar } from "@/components/tasks/TasksFilterBar";
import { TasksListView } from "@/components/tasks/TasksListView";
import { TasksPageActions } from "@/components/tasks/TasksPageActions";
import { TasksTabs } from "@/components/tasks/TasksTabs";
import { TasksViewBar } from "@/components/tasks/TasksViewBar";
import { TASKS_ALL_PROJECTS } from "@/constants/tasks/taskFilters";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useTaskListFilters } from "@/hooks/tasks/useTaskListFilters";
import { useTaskListLayout } from "@/hooks/tasks/useTaskListLayout";
import { useTasksWithUnread } from "@/hooks/tasks/useTasksWithUnread";
import { buildTaskClientFilterOptions, filterTasksByClient } from "@/utils/tasks/taskClientFilterUtils";
import { countTaskFilters } from "@/utils/tasks/taskFilterCounts";
import { filterTasksByFilters, filterTasksByPeriod } from "@/utils/tasks/taskFilters";
import { filterTasksList } from "@/utils/tasks/taskListUtils";
import { buildTaskProjectFilterOptions } from "@/utils/tasks/taskProjectFilterUtils";

const NO_TASKS = [];

// The page of All tasks and My tasks: filters, List or Board, and the drawer. tasksQuery: the useQuery of its tasks.
// startPeriod: the dates it starts with
export function TasksWorkspace({ tasksQuery, activeTab, description, viewAsPicker = null, startPeriod }) {
  const { can } = usePermissions();
  const { teamMemberId } = useAuth();
  const { range, periodProps } = usePeriod(startPeriod);
  const list = useTaskListFilters();
  const layout = useTaskListLayout();
  const [dialog, setDialog] = useState({ isOpen: false, task: null });

  // Filter in the browser: first the dates, which also decide what the project and client filters offer
  const tasks = tasksQuery.data ?? NO_TASKS;
  const tasksInPeriod = useMemo(() => filterTasksByPeriod(tasks, range), [tasks, range]);
  const clientOptions = useMemo(() => buildTaskClientFilterOptions(tasksInPeriod), [tasksInPeriod]);
  const projectOptions = useMemo(
    () => buildTaskProjectFilterOptions(filterTasksByClient(tasksInPeriod, list.clientFilter)),
    [tasksInPeriod, list.clientFilter],
  );
  const shownTasks = useMemo(() => {
    const { view, tab, clientFilter, projectFilter, searchQuery, sort, advancedFilters } = list;
    // The columns of the board are the statuses, so it shows them all
    const statusFilter = view === "board" ? "all" : list.statusFilter;
    const filters = { tab, teamMemberId, clientFilter, projectFilter, statusFilter, searchQuery, sort };
    return filterTasksByFilters(filterTasksList(tasksInPeriod, filters), advancedFilters, teamMemberId, new Date());
  }, [tasksInPeriod, list, teamMemberId]);
  const hasFilters = countTaskFilters(list).total > 0 || tasksInPeriod.length < tasks.length;

  // A project that is not in the list any more would hide everything, so go back to all projects
  const { projectFilter, setProjectFilter } = list;
  const isUnknownProject =
    tasksQuery.isSuccess &&
    projectFilter !== TASKS_ALL_PROJECTS &&
    !projectOptions.some((option) => option.value === projectFilter);
  useEffect(() => {
    if (isUnknownProject) setProjectFilter(TASKS_ALL_PROJECTS);
  }, [isUnknownProject, setProjectFilter]);

  const openAddDialog = () => setDialog({ isOpen: true, task: null });
  const viewProps = { tasks: useTasksWithUnread(shownTasks), isLoading: tasksQuery.isPending, hasFilters };

  return (
    <PageLayout
      heading="Tasks"
      description={description}
      tabs={<TasksTabs activeId={activeTab} />}
      error={tasksQuery.error?.message}
      onRetry={() => void tasksQuery.refetch()}
      actions={
        <TasksPageActions
          periodProps={periodProps}
          projectKey={projectFilter === TASKS_ALL_PROJECTS ? "" : projectFilter}
          onAddTask={can("tasks.create") ? openAddDialog : undefined}
        />
      }
      dialog={
        <>
          <TaskFormDialog task={dialog.task} open={dialog.isOpen} onOpenChange={(isOpen) => setDialog({ ...dialog, isOpen })} />
          <TaskDrawer keys={shownTasks.map((task) => task.key)} />
        </>
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <TasksFilterBar
          list={list}
          clientOptions={clientOptions}
          projectOptions={projectOptions}
          isLoading={tasksQuery.isPending}
        />
        <div className="flex flex-wrap items-center gap-2">
          {viewAsPicker}
          <TasksViewBar list={list} layout={layout} />
        </div>
      </div>
      {tasksQuery.isLoadingError ? null : list.view === "board" ? (
        <TasksBoardView {...viewProps} />
      ) : (
        <TasksListView
          {...viewProps}
          statusFilter={list.statusFilter}
          layout={layout}
          onAddTask={can("tasks.create") ? openAddDialog : undefined}
          onEditTask={(task) => setDialog({ isOpen: true, task })}
        />
      )}
    </PageLayout>
  );
}
