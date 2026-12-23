import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTaskActivity } from "@/services/tasks/taskPageService";
import { describeTaskActivity } from "@/utils/tasks/taskActivityUtils";

// What happened to a task, the newest first. A new version of the task loads it again and keeps the list on screen
export function TaskActivityList({ taskId, version }) {
  // Fetch the activity using the tasks API
  const activityQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_ACTIVITY(taskId, version),
    queryFn: () => fetchTaskActivity(taskId),
    placeholderData: keepPreviousData,
  });
  const entries = activityQuery.data;

  if (activityQuery.isPending) return <RowsSkeleton rows={3} />;
  if (activityQuery.isError) {
    return <ErrorBanner message={activityQuery.error.message} onRetry={() => void activityQuery.refetch()} />;
  }
  if (entries.length === 0) return <p className="text-muted-foreground">No activity yet.</p>;

  return (
    <div className="rounded-xl border bg-card">
      <PagedList
        rows={entries}
        renderRow={(entry) => (
          <li key={entry.id} className="px-4 py-3">
            <p className="text-foreground">{describeTaskActivity(entry)}</p>
            <p className="text-xs text-muted-foreground">{new Date(entry.created_at).toLocaleString()}</p>
          </li>
        )}
      />
    </div>
  );
}
