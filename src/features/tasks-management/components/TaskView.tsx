import { TaskViewBody } from "@/features/tasks-management/components/TaskViewBody";
import { useTaskDetail } from "@/features/tasks-management/hooks/useTaskDetail";
import type { TaskViewProps } from "@/features/tasks-management/types/taskView";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";

/** One task, in the drawer or on its page. */
export function TaskView(props: TaskViewProps) {
  const detail = useTaskDetail(props.taskId, props.onChanged);

  if (!detail.task) {
    return detail.isLoading ? <LoadingSpinner /> : <p className="text-muted-foreground">{detail.error ?? "Task not found."}</p>;
  }

  return <TaskViewBody {...props} detail={detail} task={detail.task} />;
}
