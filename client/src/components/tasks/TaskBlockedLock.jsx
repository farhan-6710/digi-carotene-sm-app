import { Lock } from "lucide-react";

import { blockedTooltip } from "@/utils/tasks/taskDependencies";

// A lock with "Blocked by DC-n" for a task held back by an open blocker; nothing otherwise
export function TaskBlockedLock({ blockers }) {
  const tooltip = blockedTooltip(blockers);
  if (!tooltip) return null;
  return (
    <span title={tooltip} aria-label={tooltip} className="inline-flex shrink-0 text-muted-foreground">
      <Lock className="size-3.5" aria-hidden="true" />
    </span>
  );
}
