import { TaskBlockedLock } from "@/features/tasks-management/components/TaskBlockedLock";
import { TaskDueText } from "@/features/tasks-management/components/TaskDueText";
import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { TaskUnreadBadge } from "@/features/tasks-management/components/TaskUnreadBadge";
import { useTaskDrawerPath } from "@/features/tasks-management/hooks/useTaskDrawerPath";
import type { TaskListCardProps } from "@/features/tasks-management/types/taskList";
import { formatAssigneeLabel } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { DirectoryRowEditButton } from "@/shared/components/DirectoryRowEditButton";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";

/** One task on a phone: title, project and people, then status, priority and due. */
export function TaskListCard({ task, canEdit, selected, onToggleSelect, onEdit }: TaskListCardProps) {
  const drawerPath = useTaskDrawerPath();
  const people = formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client });

  return (
    <DirectoryTableRow to={drawerPath(task.key)} className="flex items-start gap-3 px-4 py-3">
      {onToggleSelect ? (
        <div className="pt-0.5">
          <DirectoryBulkCheckbox checked={selected} onCheckedChange={() => onToggleSelect(task.id)} ariaLabel={`Select ${task.title}`} />
        </div>
      ) : null}
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <span className="min-w-0 truncate">{task.title}</span>
          <TaskBlockedLock taskId={task.id} />
          <TaskUnreadBadge taskId={task.id} />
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
      {canEdit ? <DirectoryRowEditButton label="Edit task" onClick={() => onEdit(task)} /> : null}
    </DirectoryTableRow>
  );
}
