import { Link } from "react-router";

import { TaskBlockedLock } from "@/features/tasks-management/components/TaskBlockedLock";
import { TaskUnreadBadge } from "@/features/tasks-management/components/TaskUnreadBadge";
import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TASK_BOARD_DRAG_TYPE } from "@/features/tasks-management/constants/taskBoard";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "@/features/tasks-management/constants/taskStatuses";
import { useTaskDrawerPath } from "@/features/tasks-management/hooks/useTaskDrawerPath";
import type { TaskBoardCardProps } from "@/features/tasks-management/types/taskBoard";
import type { TaskStatus } from "@/features/tasks-management/types/types";
import { isTaskOverdue } from "@/features/tasks-management/utils/rescheduleUtils";
import { formatTaskEtaShort } from "@/features/tasks-management/utils/taskDisplayUtils";
import { MemberInitialsAvatar } from "@/shared/components/MemberInitialsAvatar";
import { cn } from "@/shared/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

export function TaskBoardCard({ task, draggable, onDragStart, onDragEnd, onStatusChange }: TaskBoardCardProps) {
  const drawerPath = useTaskDrawerPath();
  const overdue = isTaskOverdue(task, new Date());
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
        "space-y-2 rounded-xl border border-border bg-card p-3 text-left shadow-sm hover:bg-muted/60",
        draggable && "cursor-grab active:cursor-grabbing",
      )}
    >
      <Link to={drawerPath(task.key)} draggable={false} className="block space-y-1">
        <span className="block text-xs text-muted-foreground">{task.key} · {task.projects?.project_name ?? "—"}</span>
        <span className="flex items-start gap-1.5 text-sm font-semibold text-foreground">
          <span className="min-w-0 flex-1">{task.title}</span>
          <TaskBlockedLock taskId={task.id} />
            <TaskUnreadBadge taskId={task.id} />
        </span>
      </Link>
      {onStatusChange ? (
        <Select value={task.status} onValueChange={(next) => onStatusChange(next as TaskStatus)}>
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
        <span className={cn(overdue ? "font-semibold text-destructive" : "text-muted-foreground")}>
          {task.eta_date ? formatTaskEtaShort(task.eta_date, task.eta_time) : "No date"}
        </span>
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
