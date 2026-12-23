import { CalendarClock, CheckCheck, MessageSquareWarning, Pencil, Send, ThumbsUp } from "lucide-react";

// The status of a post where only a small sign fits, such as in the calendar
export const POST_STATUS_ICONS = {
  editing: Pencil,
  sent_for_approval: Send,
  changes_suggested: MessageSquareWarning,
  approved: ThumbsUp,
  scheduled: CalendarClock,
  posted: CheckCheck,
};
