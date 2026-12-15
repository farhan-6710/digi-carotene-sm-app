import {
  TASK_PRIORITY_BADGE_CLASS,
  TASK_PRIORITY_LABELS,
} from "@/features/tasks-management/constants/taskPriorities";
import type { TaskPriorityBadgeProps } from "@/features/tasks-management/types/components";
import { cn } from "@/shared/lib/utils";

export function TaskPriorityBadge({ priority, className }: TaskPriorityBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        TASK_PRIORITY_BADGE_CLASS[priority],
        className,
      )}
    >
      {TASK_PRIORITY_LABELS[priority]}
    </span>
  );
}
