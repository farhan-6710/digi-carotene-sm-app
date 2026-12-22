import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SubtaskView } from "@/components/tasks/SubtaskView";
import { TaskView } from "@/components/tasks/TaskView";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTask } from "@/services/tasks/taskPageService";

// One task or subtask, in the drawer or on its page. idOrKey: its id or a key such as DC-12
export function OpenTask({ idOrKey, isDrawer = false, onDeleted }) {
  // Fetch the task using the tasks API
  const taskQuery = useQuery({ queryKey: QUERY_KEYS.TASK(idOrKey), queryFn: () => fetchTask(idOrKey) });
  const task = taskQuery.data;

  if (taskQuery.isPending) return <RowsSkeleton rows={8} />;

  const errorBanner = taskQuery.isError ? (
    <ErrorBanner message={taskQuery.error.message} onRetry={() => void taskQuery.refetch()} />
  ) : null;
  if (taskQuery.isLoadingError) return errorBanner;
  if (!task) return <p className="text-muted-foreground">Task not found.</p>;

  // key: another task starts with fresh fields, so it never shows or saves what belongs to the last one
  const View = task.parent ? SubtaskView : TaskView;
  return (
    <>
      {errorBanner}
      <View key={task.id} task={task} isDrawer={isDrawer} onDeleted={onDeleted} />
    </>
  );
}
