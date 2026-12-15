import { TaskPanel } from "@/features/tasks-management/components/TaskPanel";
import type { TaskDetailCardProps } from "@/features/tasks-management/types/components";

/** Task / subtask details: the description, then label / value pairs in two columns. */
export function TaskDetailCard({ heading, description, rows }: TaskDetailCardProps) {
  return (
    <TaskPanel title={heading}>
      {description ? (
        <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">{description}</p>
      ) : (
        <p className="text-sm text-muted-foreground">No description.</p>
      )}
      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-border pt-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0">
            <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{row.label}</dt>
            <dd className="mt-0.5 text-sm break-words text-foreground">{row.value}</dd>
          </div>
        ))}
      </dl>
    </TaskPanel>
  );
}
