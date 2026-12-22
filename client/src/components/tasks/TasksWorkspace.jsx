import { Plus } from "lucide-react";

import { RescheduleModal } from "@/components/tasks/RescheduleModal";
import { TaskActionModal } from "@/components/tasks/TaskActionModal";
import { TaskDialog } from "@/components/tasks/TaskDialog";
import { TaskDrawer } from "@/components/tasks/TaskDrawer";
import { TasksBoardView } from "@/components/tasks/TasksBoardView";
import { TasksFilterBar } from "@/components/tasks/TasksFilterBar";
import { TasksQuickAddBar } from "@/components/tasks/TasksQuickAddBar";
import { TasksTabs } from "@/components/tasks/TasksTabs";
import { TasksViewBar } from "@/components/tasks/TasksViewBar";
import { TasksWorkspaceTable } from "@/components/tasks/TasksWorkspaceTable";
import { ViewAsPicker } from "@/components/tasks/ViewAsPicker";
import { TASKS_ALL_PROJECTS } from "@/constants/tasks/taskProjectFilter";
import { useTasksWorkspace } from "@/hooks/tasks/useTasksWorkspace";
import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";

/** The tasks page body shared by All tasks and My Tasks: filters, List or Board, dialogs and the drawer. */
export function TasksWorkspace({ source, activeTab, description, viewAs = null }) {
  const workspace = useTasksWorkspace(source);
  const { list, layout, savedViews, listDrop, canCreate } = workspace;

  return (
    <PageLayout
      heading="Tasks"
      description={description}
      error={list.error}
      onRetry={() => void list.reload()}
      actions={
        <>
          <TableFilters title="Date filters" activeCount={1} className="w-full sm:w-auto">
            <DateFilters {...workspace.dateFilterProps} />
          </TableFilters>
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
    </PageLayout>
  );
}
