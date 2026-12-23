import { Link } from "react-router";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { TaskBlockedLock } from "@/components/tasks/TaskBlockedLock";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";
import { TaskQuickMenu } from "@/components/tasks/TaskQuickMenu";
import { TaskUnreadBadge } from "@/components/tasks/TaskUnreadBadge";
import { TASK_BOARD_DRAG_TYPE } from "@/constants/tasks/taskBoard";
import { useTaskDrawerPath } from "@/hooks/tasks/useTaskDrawerPath";
import { cn } from "@/lib/utils";

const MAX_PEOPLE = 3;

// One task on the board. Its menu changes the status without dragging. changes: what useTaskChanges returns
export function TaskBoardCard({ task, isDraggable, onDragStart, onDragEnd, changes, onEditTask }) {
  const drawerPath = useTaskDrawerPath();
  const isMoving = changes.savingId === task.id;
  const people = task.assignees.flatMap((assignee) => assignee.team_member ?? []);

  return (
    <div
      draggable={isDraggable && !isMoving}
      aria-busy={isMoving}
      onDragStart={(event) => {
        event.dataTransfer.setData(TASK_BOARD_DRAG_TYPE, task.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart(task.id);
      }}
      onDragEnd={onDragEnd}
      className={cn(
        "space-y-2.5 rounded-lg border bg-card p-3 transition-colors hover:border-brand",
        isDraggable && "cursor-grab active:cursor-grabbing",
        isMoving && "opacity-60",
      )}
    >
      <div className="flex items-start gap-2">
        <Link
          to={drawerPath(task.key)}
          draggable={false}
          className="min-w-0 flex-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <span className="line-clamp-3 font-semibold [overflow-wrap:anywhere]">{task.title}</span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">{task.projects?.project_name ?? "No project"}</span>
        </Link>
        {isMoving ? (
          <span role="status" aria-label="Saving"><LoadingSpinner size="sm" /></span>
        ) : (
          <TaskQuickMenu task={task} changes={changes} onEdit={onEditTask} />
        )}
      </div>
      <div className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <TaskDueText task={task} />
        {task.priority === "high" ? <TaskPriorityText priority="high" /> : null}
        <TaskBlockedLock blockers={task.blocked_by} />
        <TaskUnreadBadge unread={task.unread ?? 0} />
        <span className="ml-auto flex gap-1">
          {people.slice(0, MAX_PEOPLE).map((person) => (
            <span key={person.id} title={person.member_name}>
              <PersonAvatar name={person.member_name} className="size-6 text-xs" />
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
