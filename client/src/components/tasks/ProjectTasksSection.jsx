import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { useAuth } from "@/hooks/auth/useAuth";
import { TaskListFilters } from "@/components/tasks/TaskListFilters";
import { TaskDrawer } from "@/components/tasks/TaskDrawer";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { TasksTableRow } from "@/components/tasks/TasksTableRow";
import { DEFAULT_TASK_SORT } from "@/constants/tasks/taskSort";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskStatusFilter";
import { TASKS_COLUMNS, TASKS_GRID_CLASS } from "@/constants/tasks/tasksTable";
import { useAllTasks } from "@/hooks/tasks/useAllTasks";
import { canEditTaskAccess } from "@/utils/tasks/taskAccessUtils";
import { filterProjectTasks } from "@/utils/tasks/taskListUtils";
import { encodeProjectKey } from "@/utils/projects/projectKindUtils";
import { DataTable } from "@/components/shared/DataTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { Button } from "@/components/ui/button";

const NO_TASKS = [];

// The tasks of one project on its page, from the tasks this member works with
export function ProjectTasksSection({ projectId, projectKind }) {
  const { can } = usePermissions();
  const { teamMemberId, teamRole } = useAuth();
  const tasksQuery = useAllTasks();
  const tasks = tasksQuery.data ?? NO_TASKS;
  const [dialog, setDialog] = useState({ isOpen: false, task: null });
  const [sort, setSort] = useState(DEFAULT_TASK_SORT);
  const [statusFilter, setStatusFilter] = useState(DEFAULT_TASK_STATUS_FILTER);
  const [searchQuery, setSearchQuery] = useState("");

  const projectTasks = useMemo(
    () => filterProjectTasks(tasks, { projectKind, projectId, statusFilter, searchQuery, sort }),
    [tasks, projectKind, projectId, statusFilter, searchQuery, sort],
  );

  if (!can("tasks.read")) return null;

  const hasFilters = Boolean(searchQuery.trim()) || statusFilter !== DEFAULT_TASK_STATUS_FILTER;

  return (
    <div className="space-y-3">
      {tasksQuery.error ? (
        <ErrorBanner message={tasksQuery.error.message} onRetry={() => void tasksQuery.refetch()} />
      ) : null}
      {tasksQuery.isLoadingError ? null : (
        <DataTable
          title="Project tasks"
          description="Tasks linked to this project that you can access. Visibility follows your role and assignments."
          gridClass={TASKS_GRID_CLASS}
          columns={TASKS_COLUMNS}
          emptyMessage={hasFilters ? "No tasks match those filters." : "No tasks on this project yet."}
          isLoading={tasksQuery.isPending}
          isEmpty={projectTasks.length === 0}
          count={projectTasks.length}
          actions={
            <>
              <TaskListFilters
                isLoading={tasksQuery.isPending}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                sort={sort}
                onSortChange={setSort}
              />
              {can("tasks.create") ? (
                <Button
                  type="button"
                  size="sm"
                  className="w-full sm:w-auto"
                  onClick={() => setDialog({ isOpen: true, task: null })}
                >
                  <Plus aria-hidden="true" />
                  Add Task
                </Button>
              ) : null}
            </>
          }
        >
          {projectTasks.map((task) => (
            <TasksTableRow
              key={task.id}
              task={task}
              canEdit={canEditTaskAccess({ task, teamRole, teamMemberId })}
              onEdit={(item) => setDialog({ isOpen: true, task: item })}
            />
          ))}
        </DataTable>
      )}
      <TaskFormDialog
        task={dialog.task}
        projectKey={encodeProjectKey(projectKind, projectId)}
        open={dialog.isOpen}
        onOpenChange={(isOpen) => setDialog({ ...dialog, isOpen })}
      />
      <TaskDrawer keys={projectTasks.map((task) => task.key)} />
    </div>
  );
}
