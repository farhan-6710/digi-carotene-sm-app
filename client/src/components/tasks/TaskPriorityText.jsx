import { ArrowUp } from "lucide-react";

import { TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";

// The priority of a task in the lists. Only a high one stands out
export function TaskPriorityText({ priority }) {
  if (priority !== "high") return <span className="text-muted-foreground">{TASK_PRIORITY_LABELS[priority]}</span>;
  return (
    <span className="inline-flex items-center gap-1 font-semibold">
      <ArrowUp className="size-3.5" aria-hidden="true" />
      {TASK_PRIORITY_LABELS.high}
    </span>
  );
}
