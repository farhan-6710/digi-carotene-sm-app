import { useQuery } from "@tanstack/react-query";

import { TasksPageContent } from "@/components/tasks/TasksPageContent";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { ALL_TASKS_QUICK_VIEWS } from "@/constants/tasks/quickViews";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskFilters";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { useTaskListFilters } from "@/hooks/tasks/useTaskListFilters";
import { fetchTasks } from "@/services/tasks/tasksService";
import { matchTasks } from "@/utils/tasks/taskPageFilters";

const NO_TASKS = [];

// All tasks this person works with, across people and projects
export function AllTasksPage() {
  const { teamMemberId } = useAuth();
  const { can } = usePermission();
  const list = useTaskListFilters();
  // Nothing is loaded for a role that may not read tasks
  const tasksQuery = useQuery({ queryKey: QUERY_KEYS.ALL_TASKS, queryFn: fetchTasks, enabled: can("tasks.read") });
  const tasks = tasksQuery.data ?? NO_TASKS;
  const isBoard = list.view === "board";

  // Each button says how many tasks it would show with the other filters as they are
  const countTasks = (view) => {
    const statusFilter = view.status || DEFAULT_TASK_STATUS_FILTER;
    const advancedFilters = { ...list.advancedFilters, due: view.due };
    return matchTasks(tasks, { ...list, statusFilter, advancedFilters }, teamMemberId, new Date()).length;
  };
  const views = ALL_TASKS_QUICK_VIEWS.filter((view) => !isBoard || view.boardLabel);
  const chosen = views.find(
    (view) =>
      (isBoard || list.statusFilter === (view.status || DEFAULT_TASK_STATUS_FILTER)) && list.advancedFilters.due === view.due,
  );

  const quickViews = {
    items: views.map((view) => ({
      id: view.id,
      label: isBoard ? view.boardLabel : view.label,
      count: tasksQuery.data ? countTasks(view) : undefined,
    })),
    value: chosen?.id ?? "",
    onChange: (id) => {
      const view = views.find((item) => item.id === id);
      list.setStatusAndDue(view.status, view.due);
    },
    emptyPicture: chosen?.id === "open" ? "no-tasks" : "all-caught-up",
    emptyMessage: chosen?.emptyMessage,
    filterCount: chosen && chosen.id !== "open" ? 1 : 0,
  };

  return (
    <TasksPageContent
      page="all"
      tasks={tasks}
      tasksQuery={tasksQuery}
      list={list}
      quickViews={quickViews}
      description="Find a task of any person or project you have access to."
    />
  );
}
