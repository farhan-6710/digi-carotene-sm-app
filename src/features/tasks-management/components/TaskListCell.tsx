import { TaskBlockedLock } from "@/features/tasks-management/components/TaskBlockedLock";
import { TaskUnreadBadge } from "@/features/tasks-management/components/TaskUnreadBadge";
import { format } from "date-fns";

import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import type { MutedCellProps, TaskListCellProps } from "@/features/tasks-management/types/taskList";
import { formatAssigneeLabel } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { formatTaskEta } from "@/features/tasks-management/utils/taskDisplayUtils";

const Muted = ({ text }: MutedCellProps) => <p className="truncate text-sm text-muted-foreground">{text}</p>;

/** One cell of the All tasks list. */
export function TaskListCell({ task, column }: TaskListCellProps) {
  switch (column) {
    case "key":
      return <Muted text={task.key} />;
    case "title":
      return (
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <span>{task.title}</span>
            <TaskBlockedLock taskId={task.id} />
            <TaskUnreadBadge taskId={task.id} />
          </p>
          {task.description ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{task.description}</p> : null}
        </div>
      );
    case "project":
      return <Muted text={task.projects?.project_name ?? "—"} />;
    case "raised_by":
      return <Muted text={task.created_by?.member_name ?? "—"} />;
    case "assignees":
      return <Muted text={formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client })} />;
    case "priority":
      return <TaskPriorityBadge priority={task.priority} className="w-fit" />;
    case "due":
      return <Muted text={task.eta_date ? formatTaskEta(task.eta_date, task.eta_time) : "—"} />;
    case "status":
      return <TaskStatusBadge status={task.status} className="w-fit" />;
    case "updated":
      return <Muted text={format(new Date(task.updated_at), "MMM d")} />;
  }
}
