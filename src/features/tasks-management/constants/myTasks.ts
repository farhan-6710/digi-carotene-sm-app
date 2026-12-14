import type { MoveTargetId, MyTaskSectionId } from "@/features/tasks-management/types/myTasks";

export const MY_TASK_SECTIONS: { id: MyTaskSectionId; label: string }[] = [
  { id: "overdue", label: "Overdue" },
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "later", label: "Later" },
  { id: "none", label: "No date" },
  { id: "waiting", label: "Waiting on others" },
  { id: "review", label: "Review requests" },
];

export const UPCOMING_DAYS = 7;

export const VIEW_AS_PARAM = "as";

/** `days` from today in India. Later is one day past the Upcoming window. */
export const MOVE_TARGETS: { id: MoveTargetId; label: string; days: number }[] = [
  { id: "today", label: "Today", days: 0 },
  { id: "upcoming", label: "Tomorrow", days: 1 },
  { id: "later", label: "Later (next week)", days: UPCOMING_DAYS + 1 },
];

export const TASK_DRAG_TYPE = "text/task-id";
