import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTaskActivity } from "@/services/tasks/taskPageService";
import { describeTaskActivity } from "@/utils/tasks/taskActivity";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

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

  const errorBanner = activityQuery.isError ? (
    <ErrorBanner message={activityQuery.error.message} onRetry={() => void activityQuery.refetch()} />
  ) : null;
  if (!entries) return errorBanner;
  if (entries.length === 0) {
    return errorBanner ?? <DataTableEmpty picture="no-history" message="Nothing has changed yet." />;
  }

  return (
    <div className="space-y-3">
      {errorBanner}
      <div className="raised-card">
        <PagedList
          rows={entries}
          renderRow={(entry) => (
            <li key={entry.id} className="px-4 py-2.5 sm:px-5">
              <p className="wrap-anywhere">{describeTaskActivity(entry)}</p>
              <p className="text-xs text-muted-foreground">{keepTimeTogether(format(new Date(entry.created_at), "MMM d, yyyy · h:mm a"))}</p>
            </li>
          )}
        />
      </div>
    </div>
  );
}
