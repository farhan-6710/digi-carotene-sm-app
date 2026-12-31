import { WAITING_TASKS_LABELS } from "@/constants/routes/tasksRoutes";
import { DEFAULT_TASK_STATUS_FILTER } from "@/constants/tasks/taskFilters";
import { matchTasks } from "@/utils/tasks/taskPageFilters";

// The buttons above My tasks: all open tasks, and those that wait for this person. Each says how many tasks it would show
// with the other filters as they are. A list that is not loaded yet is undefined, and its button has no number.
// waitingIds: which buttons of WAITING_TASKS_LABELS to show. list: what useTaskListFilters returns
export function getMyTasksButtons({ tasks, waitingTasks, waitingIds, list, teamMemberId }, now) {
  const openList = { ...list, statusFilter: DEFAULT_TASK_STATUS_FILTER };
  const countTasks = (shown) => (shown ? matchTasks(shown, openList, teamMemberId, now).length : undefined);

  return [
    { id: "open", label: list.view === "board" ? "All" : "Open", count: countTasks(tasks) },
    ...waitingIds.map((id) => ({ id, label: WAITING_TASKS_LABELS[id], count: countTasks(waitingTasks?.[id]) })),
  ];
}
