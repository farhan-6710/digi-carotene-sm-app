import { TaskViewBody } from "@/components/tasks/TaskViewBody";
import { useTaskDetail } from "@/hooks/tasks/useTaskDetail";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";

/** One task, in the drawer or on its page. */
export function TaskView(props) {
  const detail = useTaskDetail(props.taskId, props.onChanged);

  if (!detail.task) {
    return detail.isLoading ? <RowsSkeleton rows={8} /> : <p className="text-muted-foreground">{detail.error ?? "Task not found."}</p>;
  }

  return <TaskViewBody {...props} detail={detail} task={detail.task} />;
}
