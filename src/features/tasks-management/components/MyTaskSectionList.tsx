import { MyTaskRow } from "@/features/tasks-management/components/MyTaskRow";
import type { MyTaskSectionProps } from "@/features/tasks-management/types/myTasks";
import { cn } from "@/shared/lib/utils";

/** One collapsible group, open by default. */
export function MyTaskSectionList({ section }: MyTaskSectionProps) {
  const isOverdue = section.id === "overdue";

  return (
    <details open className="rounded-xl border border-border bg-card">
      <summary className={cn("cursor-pointer px-4 py-3 text-sm font-semibold", isOverdue && "text-destructive")}>
        {section.label} ({section.tasks.length})
      </summary>
      <ul className="divide-y divide-border border-t border-border">
        {section.tasks.map((task) => (
          <MyTaskRow key={task.id} task={task} isOverdue={isOverdue} />
        ))}
      </ul>
    </details>
  );
}
