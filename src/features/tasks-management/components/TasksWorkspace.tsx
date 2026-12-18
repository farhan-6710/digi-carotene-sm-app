import { Plus } from "lucide-react";

import { RescheduleModal } from "@/features/tasks-management/components/RescheduleModal";
import { TaskActionModal } from "@/features/tasks-management/components/TaskActionModal";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import { TaskDrawer } from "@/features/tasks-management/components/TaskDrawer";
import { TasksBoardView } from "@/features/tasks-management/components/TasksBoardView";
import { TasksFilterBar } from "@/features/tasks-management/components/TasksFilterBar";
import { TasksQuickAddBar } from "@/features/tasks-management/components/TasksQuickAddBar";
import { TasksTabs } from "@/features/tasks-management/components/TasksTabs";
import { TasksViewBar } from "@/features/tasks-management/components/TasksViewBar";
import { TasksWorkspaceTable } from "@/features/tasks-management/components/TasksWorkspaceTable";
import { ViewAsPicker } from "@/features/tasks-management/components/ViewAsPicker";
import { TASKS_ALL_PROJECTS } from "@/features/tasks-management/constants/taskProjectFilter";
import { useTasksWorkspace } from "@/features/tasks-management/hooks/useTasksWorkspace";
import type { TasksWorkspaceProps } from "@/features/tasks-management/types/taskList";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { PageShell } from "@/shared/components/PageShell";
import { Button } from "@/shared/ui/button";

/** The tasks page body shared by All tasks and My Tasks: filters, List or Board, dialogs and the drawer. */
export function TasksWorkspace({ source, activeTab, description, viewAs = null }: TasksWorkspaceProps) {
  const workspace = useTasksWorkspace(source);
  const { list, layout, savedViews, listDrop, canCreate } = workspace;

  return (
    <PageShell
      heading="Tasks"
      description={description}
      error={list.error}
      onRetry={() => void list.reload()}
      actions={
        <>
          <ListingFiltersChrome title="Date filters" activeCount={1} className="w-full sm:w-auto">
            <DateFiltersTwo {...workspace.dateFilterProps} />
          </ListingFiltersChrome>
          {canCreate ? (
            <>
              <TasksQuickAddBar projectKey={list.projectFilter === TASKS_ALL_PROJECTS ? "" : list.projectFilter} />
              <Button onClick={() => workspace.openAddDialog()}>
                <Plus aria-hidden="true" />
                Add task
              </Button>
            </>
          ) : null}
        </>
      }
      dialog={
        <>
          {canCreate || workspace.canUpdate ? <TaskDialog {...workspace.dialog} /> : null}
          <TaskDrawer keys={list.filteredTasks.map((task) => task.key)} onChanged={list.reload} />
          <TaskActionModal {...listDrop.transitionModal} />
          <RescheduleModal {...listDrop.rescheduleModal} />
        </>
      }
    >
      <TasksTabs activeId={activeTab} />
      <div className="flex flex-wrap items-start justify-between gap-2">
        <TasksFilterBar {...workspace.filterProps} />
        <div className="flex flex-wrap items-center gap-2">
          {viewAs ? <ViewAsPicker {...viewAs} /> : null}
          <TasksViewBar view={list.view} onViewChange={list.setView} sort={list.sort} onSortChange={list.setSort} savedViews={savedViews} layout={layout} />
        </div>
      </div>
      {list.error && list.filteredTasks.length === 0 ? null : list.view === "board" ? (
        <TasksBoardView tasks={list.filteredTasks} isLoading={list.isLoading} hasFilters={workspace.hasFilters} reload={list.reload} />
      ) : (
        <TasksWorkspaceTable workspace={workspace} />
      )}
    </PageShell>
  );
}
