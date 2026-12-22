import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskBlockedLock } from "@/components/tasks/TaskBlockedLock";
import { TaskUnreadBadge } from "@/components/tasks/TaskUnreadBadge";
import { format } from "date-fns";

import { TaskPriorityBadge } from "@/components/tasks/TaskPriorityBadge";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeListUtils";

const Muted = ({ text }) => <p className="truncate text-sm text-muted-foreground">{text}</p>;

/** One cell of the All tasks list. */
export function TaskListCell({ task, column }) {
  switch (column) {
    case "key":
      return <Muted text={task.key} />;
    case "title":
      return (
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <span className="min-w-0 truncate">{task.title}</span>
            <TaskBlockedLock blockers={task.blocked_by} />
            <TaskUnreadBadge unread={task.unread} />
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
      return <TaskDueText task={task} className="block" />;
    case "status":
      return <TaskStatusBadge status={task.status} className="w-fit" />;
    case "updated":
      return <Muted text={format(new Date(task.updated_at), "MMM d")} />;
  }
}
