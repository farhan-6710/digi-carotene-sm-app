import { Search } from "lucide-react";

import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TaskTabFilter } from "@/components/tasks/TaskTabFilter";
import { TasksSheetRow } from "@/components/tasks/TasksSheetRow";
import { TASKS_MANAGEMENT_PATH } from "@/constants/routes/tasksRoutes";
import { tasksDirectoryConfig } from "@/constants/tasks/tasksDirectory";
import { useTasksSheetList } from "@/hooks/tasks/useTasksSheetList";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { TransitionLink } from "@/components/layout/TransitionLink";
import { Input } from "@/components/ui/input";

export function TasksSheetList({ onNavigate }) {
  const {
    tasks,
    isLoading,
    error,
    tab,
    setTab,
    searchQuery,
    setSearchQuery,
    hasSearch,
  } = useTasksSheetList();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TaskTabFilter value={tab} onChange={setTab} disabled={isLoading} />

      <div className="relative mt-3">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search tasks"
          disabled={isLoading}
          className="h-9 pl-8"
          aria-label="Search tasks"
        />
      </div>

      {error ? (
        <div className="mt-3">
          <ErrorBanner message={error} />
        </div>
      ) : null}

      {isLoading ? (
        <RowsSkeleton rows={5} />
      ) : tasks.length === 0 ? (
        <p className="mt-4 py-6 text-center text-sm text-muted-foreground">
          {hasSearch
            ? "No tasks match that search."
            : tasksDirectoryConfig.emptyMessage}
        </p>
      ) : (
        <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="divide-y divide-border">
            {tasks.map((task) => (
              <TasksSheetRow
                key={task.id}
                task={task}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      )}

      <TransitionLink
        to={TASKS_MANAGEMENT_PATH}
        onClick={onNavigate}
        className="mt-3 text-center text-xs font-medium text-primary hover:underline"
      >
        Open Task Management
      </TransitionLink>
    </div>
  );
}
