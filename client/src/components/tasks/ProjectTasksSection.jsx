import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { TaskChangeDialogs } from "@/components/tasks/TaskChangeDialogs";
import { TaskDrawer } from "@/components/tasks/TaskDrawer";
import { TaskFormSheet } from "@/components/tasks/TaskFormSheet";
import { TaskListFilters } from "@/components/tasks/TaskListFilters";
import { TasksTable } from "@/components/tasks/TasksTable";
import { Button } from "@/components/ui/button";
import { DEFAULT_TASK_SORT } from "@/constants/tasks/taskSort";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskStatusFilter";
import { NO_MATCH_MESSAGE, PROJECT_TASK_COLUMNS } from "@/constants/tasks/tasksTable";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useAllTasks } from "@/hooks/tasks/useAllTasks";
import { useTaskChanges } from "@/hooks/tasks/useTaskChanges";
import { encodeProjectKey } from "@/utils/projects/projectKindUtils";
import { filterProjectTasks } from "@/utils/tasks/taskListUtils";

const NO_TASKS = [];

// The tasks of one project on its page, from the tasks this member works with
export function ProjectTasksSection({ projectId, projectKind }) {
  const { can } = usePermissions();
  const tasksQuery = useAllTasks();
  const tasks = tasksQuery.data ?? NO_TASKS;
  const changes = useTaskChanges();
  const [form, setForm] = useState(null); // { task } while the form is open, task null for a new one
  const [sort, setSort] = useState(DEFAULT_TASK_SORT);
  const [statusFilter, setStatusFilter] = useState(DEFAULT_TASK_STATUS_FILTER);
  const [searchQuery, setSearchQuery] = useState("");

  const projectTasks = useMemo(
    () => filterProjectTasks(tasks, { projectKind, projectId, statusFilter, searchQuery, sort }),
    [tasks, projectKind, projectId, statusFilter, searchQuery, sort],
  );

  if (!can("tasks.read")) return null;

  const hasFilters = Boolean(searchQuery.trim()) || statusFilter !== DEFAULT_TASK_STATUS_FILTER;

  const tools = (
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
        <Button type="button" size="sm" onClick={() => setForm({ task: null })}>
          <Plus aria-hidden="true" />
          <span>
            Add<span className="sr-only sm:not-sr-only"> task</span>
          </span>
        </Button>
      ) : null}
    </>
  );

  return (
    <div className="space-y-3">
      {tasksQuery.error ? (
        <ErrorBanner message={tasksQuery.error.message} onRetry={() => void tasksQuery.refetch()} />
      ) : null}
      {tasksQuery.isLoadingError ? null : (
        <TasksTable
          title="Tasks"
          tasks={projectTasks}
          isLoading={tasksQuery.isPending}
          emptyPicture={hasFilters ? "nothing-found" : "no-tasks"}
          emptyMessage={hasFilters ? NO_MATCH_MESSAGE : "No open tasks in this project."}
          tools={tools}
          columnIds={PROJECT_TASK_COLUMNS}
          showProject={false}
          changes={changes}
          onEditTask={(task) => setForm({ task })}
        />
      )}
      <AnimatePresence>
        {form ? (
          <TaskFormSheet
            task={form.task}
            projectKey={encodeProjectKey(projectKind, projectId)}
            onClose={() => setForm(null)}
          />
        ) : null}
      </AnimatePresence>
      <TaskChangeDialogs changes={changes} />
      <TaskDrawer keys={projectTasks.map((task) => task.key)} />
    </div>
  );
}
