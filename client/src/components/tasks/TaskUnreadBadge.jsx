import { formatUnreadCount } from "@/utils/tasks/taskComments";

// A small count of the comments you have not read on a task; nothing when there are none
export function TaskUnreadBadge({ unread }) {
  if (unread === 0) return null;
  const text = `${unread} unread ${unread === 1 ? "comment" : "comments"}`;
  return (
    <span
      title={text}
      aria-label={text}
      className="inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full raised-icon [--face:var(--primary)] px-1 text-xs font-semibold text-primary-foreground"
    >
      {formatUnreadCount(unread)}
    </span>
  );
}
