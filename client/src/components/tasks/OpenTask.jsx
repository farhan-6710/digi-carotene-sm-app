import { useQuery } from "@tanstack/react-query";

import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { OpenTaskSkeleton } from "@/components/tasks/OpenTaskSkeleton";
import { SubtaskView } from "@/components/tasks/SubtaskView";
import { TaskView } from "@/components/tasks/TaskView";
import { buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { fetchTask } from "@/services/tasks/taskPageService";

// One task or subtask, in the drawer or on its page. idOrKey: its id or a key such as DC-12.
// onOpenForm: opens a form of OpenTaskForm. onDeleted gets the deleted task
export function OpenTask({ idOrKey, isDrawer = false, onOpenForm, onDeleted }) {
  const buildDrawerPath = useTaskDrawerPath();

  // Fetch the task using the tasks API
  const taskQuery = useQuery({ queryKey: QUERY_KEYS.TASK(idOrKey), queryFn: () => fetchTask(idOrKey) });
  const task = taskQuery.data;

  if (taskQuery.isPending) return <OpenTaskSkeleton />;

  const errorBanner = taskQuery.isError ? (
    <ErrorBanner message={taskQuery.error.message} onRetry={() => void taskQuery.refetch()} />
  ) : null;
  if (taskQuery.isLoadingError) return errorBanner;
  if (!task) return <DataTableEmpty picture="nothing-found" message="Task not found." />;

  // Another task opens where this one is open. The parent of a subtask comes without a key
  const buildPath = (other) => (isDrawer ? buildDrawerPath : buildTaskDetailPath)(other.key ?? other.id);

  // key: another task starts with fresh fields, so it never shows or saves what belongs to the last one
  const View = task.parent ? SubtaskView : TaskView;
  return (
    <>
      {errorBanner}
      <View
        key={task.id}
        task={task}
        isDrawer={isDrawer}
        buildPath={buildPath}
        onOpenForm={onOpenForm}
        onDeleted={() => onDeleted(task)}
      />
    </>
  );
}
