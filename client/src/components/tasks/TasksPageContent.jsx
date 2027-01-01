import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { LateTasksNotice } from "@/components/tasks/filters/LateTasksNotice";
import { TaskChangeDialogs } from "@/components/tasks/change-task/TaskChangeDialogs";
import { TaskDrawer } from "@/components/tasks/open-task/TaskDrawer";
import { TaskFormSheet } from "@/components/tasks/form/TaskFormSheet";
import { TaskBoard } from "@/components/tasks/board/TaskBoard";
import { TasksListView } from "@/components/tasks/list/TasksListView";
import { TasksQuickAddBar } from "@/components/tasks/quick-add/TasksQuickAddBar";
import { TasksTabs } from "@/components/tasks/TasksTabs";
import { TasksToolbar } from "@/components/tasks/filters/TasksToolbar";
import { TasksViewButtons } from "@/components/tasks/filters/TasksViewButtons";
import { Button } from "@/components/ui/button";
import { TASKS_ALL_PROJECTS, TASK_STATUS_FILTER_LABELS } from "@/constants/tasks/taskFilters";
import { NO_MATCH_MESSAGE } from "@/constants/tasks/quickViews";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { useTaskChanges } from "@/hooks/tasks/useTaskChanges";
import { useTaskListLayout } from "@/hooks/tasks/useTaskListLayout";
import { useTasksWithUnread } from "@/hooks/tasks/useTasksWithUnread";
import { countTaskFilters, getLateTasksOutsideDates, matchTasks } from "@/utils/tasks/taskPageFilters";

// The page of My tasks and All tasks: quick views, filters, List or Board, and the open task. page: "my" or "all".
// tasksQuery: the useQuery that `tasks` come from. list: what useTaskListFilters returns. quickViews: the buttons above
// the list as { items, value, onChange }, the text for an empty list and how many filters the chosen button sets itself
export function TasksPageContent({ page, tasks, tasksQuery, list, quickViews, description, personPicker }) {
  const { can } = usePermission();
  const { teamMemberId } = useAuth();
  const layout = useTaskListLayout();
  const changes = useTaskChanges();
  const [form, setForm] = useState(null); // { task } while the form is open, task null for a new one

  // Filter in the browser
  const shownTasks = useMemo(() => matchTasks(tasks, list, teamMemberId, new Date()), [tasks, list, teamMemberId]);
  const hiddenLateTasks = getLateTasksOutsideDates(tasks, list, teamMemberId, new Date());
  const canShowTasks = !tasksQuery.isLoadingError;
  const isBoard = list.view === "board";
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
    tools: <TasksToolbar page={page} tasks={tasks} tasksQuery={tasksQuery} list={list} layout={layout} />,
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
            <Button variant="primary" onClick={() => setForm({ task: null })}>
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
      controls={<TasksViewButtons list={list} quickViews={quickViews} personPicker={personPicker} />}
    >
      <div className="space-y-6">
        <LateTasksNotice count={hiddenLateTasks.length} onShowAllDates={list.showAllDates} />
        {canShowTasks && isBoard ? <TaskBoard {...viewProps} /> : null}
        {canShowTasks && !isBoard ? (
          <TasksListView {...viewProps} title={title} layout={layout} filterKey={JSON.stringify([quickViews.value, list])} />
        ) : null}
      </div>
    </PageLayout>
  );
}
