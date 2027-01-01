import { cn } from "@/lib/utils";
import { daysUntil, isTaskOverdue } from "@/utils/tasks/taskDue";
import { formatTaskEtaShort } from "@/utils/tasks/taskDueText";

const DAY_NAMES = { 0: "Today", 1: "Tomorrow" };

// How late a task is, for days before today such as -4
function getLateText(days) {
  if (days === 0) return "late";
  if (days === -1) return "1 day late";
  return `${-days} days late`;
}

// When a task is due: "Today · 5:00 PM", "Dec 28", or in red "Dec 10 · 4 days late"
export function TaskDueText({ task, className }) {
  if (!task.eta_date) return <span className={cn("text-muted-foreground", className)}>No date</span>;

  const now = new Date();
  const days = daysUntil(task.eta_date, now);
  const [date, time] = formatTaskEtaShort(task.eta_date, task.eta_time).split(" · ");
  const isLate = isTaskOverdue(task, now);

  // On a narrow screen the text breaks after the dot, never inside "3 days late"
  const parts = [DAY_NAMES[days] ?? date, isLate ? getLateText(days) : time].filter(Boolean);

  return (
    <span className={cn("tabular-nums", isLate && "font-semibold text-destructive", className)}>
      {parts.map((part) => part.replaceAll(" ", "\u00a0")).join(" · ")}
    </span>
  );
}
