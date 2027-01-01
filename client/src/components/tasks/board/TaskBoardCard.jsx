import { Link } from "react-router";

import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { TaskBlockedLock } from "@/components/tasks/TaskBlockedLock";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";
import { TaskQuickMenu } from "@/components/tasks/change-task/TaskQuickMenu";
import { TaskUnreadBadge } from "@/components/tasks/TaskUnreadBadge";
import { TASK_DRAG_TYPE } from "@/constants/tasks/taskLayout";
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
        event.dataTransfer.setData(TASK_DRAG_TYPE, task.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart(task.id);
      }}
      onDragEnd={onDragEnd}
      className={cn(
        "space-y-2.5 card-surface rounded-lg p-3 transition-colors hover:border-primary",
        isDraggable && "cursor-grab active:cursor-grabbing",
        isMoving && "opacity-60",
      )}
    >
      <div className="flex items-start gap-2">
        <Link
          to={drawerPath(task.key)}
          draggable={false}
          className="min-w-0 flex-1 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="line-clamp-3 font-semibold [overflow-wrap:anywhere]">{task.title}</span>
          <span className="mt-0.5 block text-xs text-muted-foreground max-md:line-clamp-2 md:truncate">{task.projects?.project_name ?? "No project"}</span>
        </Link>
        <TaskQuickMenu task={task} changes={changes} onEdit={onEditTask} />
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
