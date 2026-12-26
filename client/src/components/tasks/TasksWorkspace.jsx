import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Columns3, List, Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { LateTasksNotice } from "@/components/tasks/LateTasksNotice";
import { TaskChangeDialogs } from "@/components/tasks/TaskChangeDialogs";
import { TaskDrawer } from "@/components/tasks/TaskDrawer";
import { TaskFormSheet } from "@/components/tasks/TaskFormSheet";
import { TasksBoardView } from "@/components/tasks/TasksBoardView";
import { TasksListView } from "@/components/tasks/TasksListView";
import { TasksQuickAddBar } from "@/components/tasks/TasksQuickAddBar";
import { TasksTabs } from "@/components/tasks/TasksTabs";
import { TasksTools } from "@/components/tasks/TasksTools";
import { Button } from "@/components/ui/button";
import { TASK_VIEW_LABELS } from "@/constants/tasks/taskBoard";
import { TASKS_ALL_PROJECTS } from "@/constants/tasks/taskFilters";
import { TASK_STATUS_FILTER_LABELS } from "@/constants/tasks/taskStatusFilter";
import { NO_MATCH_MESSAGE } from "@/constants/tasks/tasksTable";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useTaskChanges } from "@/hooks/tasks/useTaskChanges";
import { useTaskListLayout } from "@/hooks/tasks/useTaskListLayout";
import { useTasksWithUnread } from "@/hooks/tasks/useTasksWithUnread";
import { countTaskFilters, getLateTasksOutsideDates, matchTasks } from "@/utils/tasks/taskPageFilters";

const viewLabel = (id) => <span className="sr-only sm:not-sr-only">{TASK_VIEW_LABELS[id]}</span>;
const VIEW_ITEMS = [
  { id: "list", label: viewLabel("list"), icon: List },
  { id: "board", label: viewLabel("board"), icon: Columns3 },
];

// The page of My tasks and All tasks: quick views, filters, List or Board, and the open task. page: "my" or "all".
// tasksQuery: the useQuery that `tasks` come from. list: what useTaskListFilters returns. quickViews: the buttons above
// the list as { items, value, onChange }, the text for an empty list and how many filters the chosen button sets itself
export function TasksWorkspace({ page, tasks, tasksQuery, list, quickViews, description, personPicker }) {
  const { can } = usePermissions();
  const { teamMemberId } = useAuth();
  const layout = useTaskListLayout();
  const changes = useTaskChanges();
  const [form, setForm] = useState(null); // { task } while the form is open, task null for a new one

  // Filter in the browser
  const shownTasks = useMemo(() => matchTasks(tasks, list, teamMemberId, new Date()), [tasks, list, teamMemberId]);
  const hiddenLateTasks = getLateTasksOutsideDates(tasks, list, teamMemberId, new Date());
  const hasFilters = Boolean(list.searchQuery.trim()) || countTaskFilters(list) > quickViews.filterCount;

  // The list is named after the chosen button, or after its status
  const chosenView = quickViews.items.find((item) => item.id === quickViews.value && item.id !== "open");
  const title = chosenView?.label ?? `${TASK_STATUS_FILTER_LABELS[list.statusFilter]} tasks`;

  const viewProps = {
    tasks: useTasksWithUnread(shownTasks),
    isLoading: tasksQuery.isPending,
    emptyPicture: hasFilters ? "nothing-found" : quickViews.emptyPicture,
    emptyMessage: hasFilters ? (
      <>
        {NO_MATCH_MESSAGE}{" "}
        <Button type="button" variant="link" size="inline" onClick={list.clearFilters}>
          Clear filters
        </Button>
      </>
    ) : (
      quickViews.emptyMessage
    ),
    tools: <TasksTools page={page} tasks={tasks} tasksQuery={tasksQuery} list={list} layout={layout} />,
    changes,
    onEditTask: (task) => setForm({ task }),
  };

  return (
    <PageLayout
      heading="Tasks"
      description={description}
      tabs={<TasksTabs activeId={page} />}
      error={tasksQuery.error?.message}
      onRetry={() => void tasksQuery.refetch()}
      actions={
        can("tasks.create") ? (
          <>
            <TasksQuickAddBar projectKey={list.projectFilter === TASKS_ALL_PROJECTS ? "" : list.projectFilter} />
            <Button variant="accent" onClick={() => setForm({ task: null })}>
              <Plus aria-hidden="true" /> Add task
            </Button>
          </>
        ) : null
      }
      dialog={
        <>
          <AnimatePresence>
            {form ? <TaskFormSheet task={form.task} onClose={() => setForm(null)} /> : null}
          </AnimatePresence>
          <TaskChangeDialogs changes={changes} />
          <TaskDrawer keys={shownTasks.map((task) => task.key)} />
        </>
      }
      controls={
        // List or Board stands first, so it stays in its place when the buttons after it change. On a phone and tablet they are in the second row
        <div className="flex flex-wrap items-start gap-2 max-lg:gap-y-3">
          <ViewSwitch label="List or board" items={VIEW_ITEMS} value={list.view} onChange={list.setView} />
          <div className="order-last w-full min-w-0 lg:order-none lg:w-auto lg:flex-1">
            <ViewSwitch label="Which tasks" items={quickViews.items} value={quickViews.value} onChange={quickViews.onChange} />
          </div>
          {personPicker ? <div className="ml-auto max-w-full max-md:*:max-w-full max-md:*:text-sm">{personPicker}</div> : null}
        </div>
      }
    >
      <div className="space-y-6">
        <LateTasksNotice count={hiddenLateTasks.length} onShowAllDates={list.showAllDates} />
        {tasksQuery.isLoadingError ? null : list.view === "board" ? (
          <TasksBoardView {...viewProps} />
        ) : (
          <TasksListView {...viewProps} title={title} layout={layout} filterKey={JSON.stringify([quickViews.value, list])} />
        )}
      </div>
    </PageLayout>
  );
}
