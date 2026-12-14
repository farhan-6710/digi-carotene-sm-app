import type { MyTaskSectionId } from "@/features/tasks-management/types/myTasks";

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
