import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TaskListFilters } from "@/features/tasks-management/components/TaskListFilters";
import { TaskDrawer } from "@/features/tasks-management/components/TaskDrawer";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import { TasksTableRow } from "@/features/tasks-management/components/TasksTableRow";
import {
  DEFAULT_TASK_SORT,
  type TaskSortId,
} from "@/features/tasks-management/constants/taskSort";
import {
  DEFAULT_TASK_STATUS_FILTER,
  type TaskStatusFilterId,
} from "@/features/tasks-management/constants/taskStatusFilter";
import {
  TASKS_GRID_CLASS,
  tasksColumns,
} from "@/features/tasks-management/constants/tasksDirectory";
import type { ProjectTasksSectionProps } from "@/features/tasks-management/types/components";
import { useTaskDialog } from "@/features/tasks-management/hooks/useTaskDialog";
import { useTasksQuery } from "@/features/tasks-management/hooks/useTasksQuery";
import { canEditTaskAccess } from "@/features/tasks-management/utils/taskAccessUtils";
import { filterProjectTasks } from "@/features/tasks-management/utils/taskListUtils";
import { encodeProjectKey } from "@/features/sm-projects/utils/projectKindUtils";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { Button } from "@/shared/ui/button";

/** Project detail tasks list (RBAC fetch, then filtered to this project). */
export function ProjectTasksSection({ projectId, projectKind }: ProjectTasksSectionProps) {
  const { can } = usePermissions();
  const { teamMemberId, teamRole } = useAuth();
  const { tasks, isLoading, error, setError, reload } = useTasksQuery();
  const { openAddDialog, openEditDialog, dialog } = useTaskDialog({ reload, setError });
  const [sort, setSort] = useState<TaskSortId>(DEFAULT_TASK_SORT);
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilterId>(DEFAULT_TASK_STATUS_FILTER);
  const [searchQuery, setSearchQuery] = useState("");

  const projectTasks = useMemo(
    () => filterProjectTasks(tasks, { projectKind, projectId, statusFilter, searchQuery, sort }),
    [tasks, projectKind, projectId, statusFilter, searchQuery, sort],
  );

  if (!can("tasks.read")) return null;

  const projectKey = encodeProjectKey(projectKind, projectId);
  const hasFilters =
    Boolean(searchQuery.trim()) || statusFilter !== DEFAULT_TASK_STATUS_FILTER;

  return (
    <div className="space-y-3">
      {error ? <ErrorBanner message={error} /> : null}
      <DirectoryTable
        title="Project tasks"
        description="Tasks linked to this project that you can access. Visibility follows your role and assignments."
        gridClass={TASKS_GRID_CLASS}
        columns={tasksColumns}
        emptyMessage={hasFilters ? "No tasks match those filters." : "No tasks on this project yet."}
        isLoading={isLoading}
        isEmpty={projectTasks.length === 0}
        count={projectTasks.length}
        headerAside={
          can("tasks.create") ? (
            <Button type="button" size="sm" className="w-full sm:w-auto" onClick={() => openAddDialog({ projectKey })}>
              <Plus aria-hidden="true" />
              Add Task
            </Button>
          ) : null
        }
        filters={
          <TaskListFilters
            isLoading={isLoading}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            sort={sort}
            onSortChange={setSort}
          />
        }
      >
        {projectTasks.map((task) => (
          <TasksTableRow
            key={task.id}
            task={task}
            canEdit={canEditTaskAccess({ task, teamRole, teamMemberId })}
            onEdit={openEditDialog}
          />
        ))}
      </DirectoryTable>
      {can("tasks.create") || can("tasks.update") ? <TaskDialog {...dialog} /> : null}
      <TaskDrawer keys={projectTasks.map((task) => task.key)} onChanged={reload} />
    </div>
  );
}
