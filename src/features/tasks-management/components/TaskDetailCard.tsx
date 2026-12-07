import { DetailRow } from "@/shared/components/DetailRow";
import type { TaskDetailCardProps } from "@/features/tasks-management/types/components";

/** Task / subtask detail card: heading, description, then label–value rows. */
export function TaskDetailCard({ heading, description, rows }: TaskDetailCardProps) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border px-5 py-4 sm:px-6 sm:py-5">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {heading}
        </p>
        {description ? (
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {description}
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No description.</p>
        )}
      </div>
      <div className="divide-y divide-border">
        {rows.map((row) => (
          <DetailRow key={row.label} label={row.label} value={row.value} />
        ))}
      </div>
    </div>
  );
}
