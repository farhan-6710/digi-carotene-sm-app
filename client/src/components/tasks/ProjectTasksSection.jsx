import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { TaskChangeDialogs } from "@/components/tasks/change-task/TaskChangeDialogs";
import { TaskDrawer } from "@/components/tasks/open-task/TaskDrawer";
import { TaskFormSheet } from "@/components/tasks/form/TaskFormSheet";
import { TaskStatusFilter } from "@/components/tasks/filters/TaskStatusFilter";
import { TaskSortSelect } from "@/components/tasks/filters/TaskSortSelect";
import { TasksTable } from "@/components/tasks/list/TasksTable";
import { DEFAULT_TASK_SORT } from "@/constants/tasks/taskSort";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskFilters";
import { NO_MATCH_MESSAGE } from "@/constants/tasks/quickViews";
import { DEFAULT_TASK_COLUMNS } from "@/constants/tasks/taskColumns";
import { useAllTasks } from "@/hooks/tasks/useAllTasks";
import { useTaskChanges } from "@/hooks/tasks/useTaskChanges";
import { encodeProjectKey } from "@/utils/projects/projectKind";
import { filterProjectTasks } from "@/utils/tasks/taskLists";

const NO_TASKS = [];

// The tasks of one project on its page, from the tasks this member works with. Show it only to who may read tasks
export function ProjectTasksSection({ projectId, projectKind }) {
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

  const hasStatusFilter = statusFilter !== DEFAULT_TASK_STATUS_FILTER;
  const hasFilters = Boolean(searchQuery.trim()) || hasStatusFilter;
  const isLoading = tasksQuery.isPending;

  const tools = (
    <>
      <TableFilters
        activeCount={hasStatusFilter ? 1 : 0}
        className="w-full"
        search={
          <TableSearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search tasks" disabled={isLoading} />
        }
      >
        <TaskStatusFilter value={statusFilter} onChange={setStatusFilter} disabled={isLoading} />
        <TaskSortSelect value={sort} onChange={setSort} disabled={isLoading} />
      </TableFilters>
      <PermissionButton permission="tasks.create" type="button" size="sm" onClick={() => setForm({ task: null })}>
        <Plus aria-hidden="true" />
        <span>
          Add<span className="sr-only sm:not-sr-only"> task</span>
        </span>
      </PermissionButton>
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
          isLoading={isLoading}
          emptyPicture={hasFilters ? "nothing-found" : "no-tasks"}
          emptyMessage={hasFilters ? NO_MATCH_MESSAGE : "No open tasks in this project."}
          tools={tools}
          columnIds={DEFAULT_TASK_COLUMNS}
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
