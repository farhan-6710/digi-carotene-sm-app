import { Link } from "react-router";

import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskBlockedLock } from "@/components/tasks/TaskBlockedLock";
import { TaskUnreadBadge } from "@/components/tasks/TaskUnreadBadge";
import { TaskPriorityBadge } from "@/components/tasks/TaskPriorityBadge";
import { TASK_BOARD_DRAG_TYPE } from "@/constants/tasks/taskBoard";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "@/constants/tasks/taskStatuses";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { MemberInitialsAvatar } from "@/components/shared/MemberInitialsAvatar";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// One task on the board. onStatusChange: shows a status picker, for phones, where nothing can be dragged
export function TaskBoardCard({ task, draggable, isMoving = false, onDragStart, onDragEnd, onStatusChange }) {
  const drawerPath = useTaskDrawerPath();
  const people = task.assignees.flatMap((assignee) => assignee.team_member ?? []);

  return (
    <div
      draggable={draggable}
      onDragStart={(event) => {
        event.dataTransfer.setData(TASK_BOARD_DRAG_TYPE, task.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart?.(task.id);
      }}
      onDragEnd={onDragEnd}
      className={cn(
        "space-y-2 rounded-lg border border-border bg-card p-3 text-left shadow-xs hover:bg-muted/60",
        draggable && "cursor-grab active:cursor-grabbing",
        isMoving && "opacity-60",
      )}
      aria-busy={isMoving}
    >
      <Link to={drawerPath(task.key)} draggable={false} className="block space-y-1">
        <span className="block text-xs text-muted-foreground">{task.key} · {task.projects?.project_name ?? "—"}</span>
        <span className="flex items-start gap-1.5 text-sm font-medium text-foreground">
          <span className="min-w-0 flex-1">{task.title}</span>
          <TaskBlockedLock blockers={task.blocked_by} />
          <TaskUnreadBadge unread={task.unread} />
          {isMoving ? <span role="status" aria-label="Moving"><LoadingSpinner size="sm" /></span> : null}
        </span>
      </Link>
      {onStatusChange ? (
        <Select value={task.status} onValueChange={(next) => onStatusChange(next)}>
          <SelectTrigger className="h-8 w-full" aria-label="Move to status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="z-[90]">
            {TASK_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>{TASK_STATUS_LABELS[status]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <TaskDueText task={task} className="text-xs" />
        <span className="flex items-center gap-1.5">
          <TaskPriorityBadge priority={task.priority} />
          {people.slice(0, 3).map((person) => (
            <MemberInitialsAvatar key={person.id} name={person.member_name} className="size-6 text-[10px]" />
          ))}
        </span>
      </div>
    </div>
  );
}
