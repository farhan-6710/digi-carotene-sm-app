import { useTaskActivity } from "@/features/tasks-management/hooks/useTaskActivity";
import type { TaskActivityListProps } from "@/features/tasks-management/types/taskDrawer";
import { describeTaskActivity } from "@/features/tasks-management/utils/taskActivityUtils";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";

export function TaskActivityList({ taskId, version }: TaskActivityListProps) {
  const { entries, isLoading, error } = useTaskActivity(taskId, version);

  if (isLoading) return <RowsSkeleton rows={3} />;
  if (error) return <ErrorBanner message={error} />;
  if (entries.length === 0) return <p className="text-muted-foreground">No activity yet.</p>;

  return (
    <ul className="divide-y divide-border rounded-xl border border-border bg-card">
      {entries.map((entry) => (
        <li key={entry.id} className="px-4 py-3">
          <p className="text-foreground">{describeTaskActivity(entry)}</p>
          <p className="text-xs text-muted-foreground">{new Date(entry.created_at).toLocaleString()}</p>
        </li>
      ))}
    </ul>
  );
}
