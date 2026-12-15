import { Lock } from "lucide-react";

import { useTaskBlockers } from "@/features/tasks-management/hooks/useTaskBlockers";
import type { TaskBlockedLockProps } from "@/features/tasks-management/types/dependencies";
import { blockedTooltip } from "@/features/tasks-management/utils/taskDependencies";

/** A lock with "Blocked by DC-n" for a task held back by an open blocker; nothing otherwise. */
export function TaskBlockedLock({ taskId }: TaskBlockedLockProps) {
  const tooltip = blockedTooltip(useTaskBlockers(taskId));
  if (!tooltip) return null;
  return (
    <span title={tooltip} aria-label={tooltip} className="inline-flex shrink-0 text-amber-600">
      <Lock className="size-3.5" aria-hidden="true" />
    </span>
  );
}
