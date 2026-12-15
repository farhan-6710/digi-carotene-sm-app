import { UNREAD_BADGE_MAX } from "@/features/tasks-management/constants/taskRealtime";
import type { TaskMessage } from "@/features/tasks-management/types/types";

type UnreadInput = { messages: TaskMessage[]; lastReadAt: string | null; teamMemberId: string | null };

/** A comment is unread when someone else wrote it after `lastReadAt` (never read: all of theirs). Deleted ones do not count. */
export function unreadComments({ messages, lastReadAt, teamMemberId }: UnreadInput): TaskMessage[] {
  const readTime = lastReadAt ? new Date(lastReadAt).getTime() : -Infinity;
  return messages.filter(
    (message) =>
      !message.deleted_at &&
      message.author_team_member_id !== teamMemberId &&
      new Date(message.created_at).getTime() > readTime,
  );
}

/** The oldest unread comment, or null. */
export function firstUnreadCommentId(input: UnreadInput): string | null {
  const [first] = [...unreadComments(input)].sort((a, b) => a.created_at.localeCompare(b.created_at));
  return first?.id ?? null;
}

/** Badge text: "3", capped at "99+". */
export function unreadLabel(count: number): string {
  return count > UNREAD_BADGE_MAX ? `${UNREAD_BADGE_MAX}+` : String(count);
}
