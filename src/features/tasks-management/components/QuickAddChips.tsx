import { TASK_PRIORITY_LABELS } from "@/features/tasks-management/constants/taskPriorities";
import { TASK_TYPE_LABELS } from "@/features/tasks-management/constants/taskTypes";
import type { QuickAddChipsProps } from "@/features/tasks-management/types/quickAdd";
import { formatTaskEta } from "@/features/tasks-management/utils/taskDisplayUtils";
import { cn } from "@/shared/lib/utils";
import { QUICK_ADD_CHIP_CLASS } from "@/features/tasks-management/constants/quickAdd";

/** What the phrase was understood as. */
export function QuickAddChips({ parsed, assigneeNames, problems, isPast }: QuickAddChipsProps) {
  const { due, priority, type } = parsed;

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1.5">
        {assigneeNames.map((name) => (
          <span key={name} className={QUICK_ADD_CHIP_CLASS}>@{name}</span>
        ))}
        <span className={cn(QUICK_ADD_CHIP_CLASS, isPast && "bg-destructive/10 text-destructive")}>
          {formatTaskEta(due.date, due.time)}
          {due.isDefault ? " (default)" : ""}
        </span>
        {priority ? <span className={QUICK_ADD_CHIP_CLASS}>{TASK_PRIORITY_LABELS[priority]}</span> : null}
        {type ? <span className={QUICK_ADD_CHIP_CLASS}>{TASK_TYPE_LABELS[type]}</span> : null}
      </div>
      {isPast ? <p className="text-xs text-destructive">That time has passed. The task will be created as overdue.</p> : null}
      {problems.map((problem) => (
        <p key={problem} className="text-xs text-destructive">{problem}</p>
      ))}
    </div>
  );
}
