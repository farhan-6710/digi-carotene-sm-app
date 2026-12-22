import { TaskBlockedLock } from "@/components/tasks/TaskBlockedLock";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskPriorityBadge } from "@/components/tasks/TaskPriorityBadge";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { TaskUnreadBadge } from "@/components/tasks/TaskUnreadBadge";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeListUtils";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { RowEditButton } from "@/components/shared/RowEditButton";
import { DataTableRow } from "@/components/shared/DataTableRow";

/** One task on a phone: title, project and people, then status, priority and due. */
export function TaskListCard({ task, canEdit, selected, onToggleSelect, onEdit }) {
  const drawerPath = useTaskDrawerPath();
  const people = formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client });

  return (
    <DataTableRow to={drawerPath(task.key)} className="flex items-start gap-3 px-4 py-3">
      {onToggleSelect ? (
        <div className="pt-0.5">
          <RowCheckbox checked={selected} onCheckedChange={() => onToggleSelect(task.id)} ariaLabel={`Select ${task.title}`} />
        </div>
      ) : null}
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <span className="min-w-0 truncate">{task.title}</span>
          <TaskBlockedLock blockers={task.blocked_by} />
          <TaskUnreadBadge unread={task.unread} />
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {task.key} · {task.projects?.project_name ?? "No project"} · {people}
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <TaskStatusBadge status={task.status} />
          <TaskPriorityBadge priority={task.priority} />
          <TaskDueText task={task} className="text-xs" />
        </div>
      </div>
      {canEdit ? <RowEditButton label="Edit task" onClick={() => onEdit(task)} /> : null}
    </DataTableRow>
  );
}
