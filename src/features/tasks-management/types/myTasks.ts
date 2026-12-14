import type { Task } from "@/features/tasks-management/types/types";

export type MyTaskSectionId = "overdue" | "today" | "upcoming" | "later" | "none" | "waiting" | "review";

export type MyTaskSection = { id: MyTaskSectionId; label: string; tasks: Task[] };

export type MyTaskSectionProps = { section: MyTaskSection };

export type MyTaskRowProps = { task: Task; isOverdue: boolean };

export type ViewAsPickerProps = { value: string; onChange: (teamMemberId: string) => void };

export type TasksTabId = "my" | "all";

export type TasksTabsProps = { activeId: TasksTabId };
