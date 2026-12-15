import type { TaskPanelProps } from "@/features/tasks-management/types/components";

/** Card for one part of a task (details, checklist, dependencies, files): DESIGN.md card style. */
export function TaskPanel({ title, count, aside, children }: TaskPanelProps) {
  return (
    <section aria-label={title} className="min-w-0 rounded-xl border border-border bg-card shadow-xs">
      <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {count === undefined ? null : (
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">{count}</span>
        )}
        {aside ? <div className="ml-auto flex items-center gap-1.5">{aside}</div> : null}
      </div>
      <div className="space-y-3 p-4">{children}</div>
    </section>
  );
}
