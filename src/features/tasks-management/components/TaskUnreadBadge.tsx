import { useTaskUnread } from "@/features/tasks-management/hooks/useTaskUnread";
import { unreadLabel } from "@/features/tasks-management/utils/taskUnread";

/** A small count of comments you have not read on a task; nothing when there are none. */
export function TaskUnreadBadge({ taskId }: { taskId: string }) {
  const unread = useTaskUnread(taskId);
  if (unread === 0) return null;
  const text = `${unread} unread ${unread === 1 ? "comment" : "comments"}`;
  return (
    <span
      title={text}
      aria-label={text}
      className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
    >
      {unreadLabel(unread)}
    </span>
  );
}
