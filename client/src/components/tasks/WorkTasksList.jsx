import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import { TransitionLink } from "@/components/layout/TransitionLink";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { TASK_TAB_LABELS, TASK_TABS, DEFAULT_TASK_TAB } from "@/constants/tasks/taskTabs";
import { WorkTaskRow } from "@/components/tasks/WorkTaskRow";
import { Input } from "@/components/ui/input";
import { TASKS_MANAGEMENT_PATH } from "@/constants/routes/tasksRoutes";
import { NO_TASKS_MESSAGE } from "@/constants/tasks/tasksTable";
import { useAuth } from "@/hooks/auth/useAuth";
import { useAllTasks } from "@/hooks/tasks/useAllTasks";
import { filterWorkPanelTasks } from "@/utils/tasks/taskListUtils";

const NO_TASKS = [];

// The open tasks in the Work panel. onNavigate: closes the panel
export function WorkTasksList({ onNavigate }) {
  const { teamMemberId } = useAuth();
  const tasksQuery = useAllTasks();
  const allTasks = tasksQuery.data ?? NO_TASKS;
  const [tab, setTab] = useState(DEFAULT_TASK_TAB);
  const [searchQuery, setSearchQuery] = useState("");

  const tasks = useMemo(
    () => filterWorkPanelTasks(allTasks, { tab, teamMemberId, searchQuery }),
    [allTasks, tab, teamMemberId, searchQuery],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <SegmentedControl
        label="Tasks"
        items={TASK_TABS.map((id) => ({ id, label: TASK_TAB_LABELS[id], disabled: tasksQuery.isPending }))}
        value={tab}
        onChange={setTab}
      />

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
          disabled={tasksQuery.isPending}
          className="h-9 pl-8"
          aria-label="Search tasks"
        />
      </div>

      {tasksQuery.error ? (
        <div className="mt-3">
          <ErrorBanner message={tasksQuery.error.message} onRetry={() => void tasksQuery.refetch()} />
        </div>
      ) : null}

      {tasksQuery.isPending ? (
        <RowsSkeleton rows={5} />
      ) : tasksQuery.isLoadingError ? null : tasks.length === 0 ? (
        <p className="mt-4 py-6 text-center text-sm text-muted-foreground">
          {searchQuery.trim() ? "No tasks match that search." : NO_TASKS_MESSAGE}
        </p>
      ) : (
        <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="divide-y divide-border">
            {tasks.map((task) => (
              <WorkTaskRow key={task.id} task={task} onNavigate={onNavigate} />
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
