import { TaskBlockedLock } from "@/components/tasks/TaskBlockedLock";
import { TaskUnreadBadge } from "@/components/tasks/TaskUnreadBadge";

// The title of a task in the list, on a phone in two lines, with a lock when it is held back and the number of unread comments.
// detail: the small text under it, such as the project
export function TaskTitleCell({ task, detail }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 font-semibold">
        <span className="min-w-0 max-md:line-clamp-2 max-md:wrap-anywhere md:truncate" title={task.title}>{task.title}</span>
        <TaskBlockedLock blockers={task.blocked_by} />
        <TaskUnreadBadge unread={task.unread ?? 0} />
      </p>
      {detail ? <p className="mt-0.5 text-xs text-muted-foreground max-md:line-clamp-2 max-md:wrap-anywhere md:truncate">{detail}</p> : null}
    </div>
  );
}
