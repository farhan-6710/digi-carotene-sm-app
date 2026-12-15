import { TASK_STATUS_BADGE_CLASS, TASK_STATUS_LABELS } from "@/features/tasks-management/constants/taskStatuses";
import type { TaskStatusBadgeProps } from "@/features/tasks-management/types/components";
import { cn } from "@/shared/lib/utils";

export function TaskStatusBadge({ status, className }: TaskStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        TASK_STATUS_BADGE_CLASS[status],
        className,
      )}
    >
      {TASK_STATUS_LABELS[status]}
    </span>
  );
}
