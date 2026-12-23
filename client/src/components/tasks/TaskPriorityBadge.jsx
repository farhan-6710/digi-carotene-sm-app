import {
  TASK_PRIORITY_BADGE_CLASS,
  TASK_PRIORITY_LABELS,
} from "@/constants/tasks/taskPriorities";
import { cn } from "@/lib/utils";

// The priority of a task as a coloured badge
export function TaskPriorityBadge({ priority, className }) {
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
