import { UNREAD_BADGE_MAX } from "@/constants/tasks/unreadComments";

// Badge text: "3", capped at "99+"
export function unreadLabel(count) {
  return count > UNREAD_BADGE_MAX ? `${UNREAD_BADGE_MAX}+` : String(count);
}
