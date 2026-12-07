import { TASK_STATUS_LABELS } from "@/features/tasks-management/constants/taskStatuses";
import type { TaskStatusBadgeProps } from "@/features/tasks-management/types/components";
import { cn } from "@/shared/lib/utils";

export function TaskStatusBadge({ status, className }: TaskStatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground",
        className,
      )}
    >
      {TASK_STATUS_LABELS[status]}
    </span>
  );
}
