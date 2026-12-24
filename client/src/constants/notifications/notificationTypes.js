import { AtSign, Ban, CircleCheck, Eye, ListTodo, Reply, Undo2, UserPlus } from "lucide-react";

// The tabs of the Notifications page
export const NOTIFICATION_TABS = [
  { id: "all", label: "All" },
  { id: "mentions", label: "Mentions" },
  { id: "tasks", label: "Tasks" },
  { id: "leads", label: "Leads" },
];

// For each type: its tab, its icon and the words between the person and what it is about,
// such as "Asha mentioned you in Festival reel". A type without a person starts with the thing: "Logo is not blocked anymore"
export const NOTIFICATION_TYPES = {
  mention: { tab: "mentions", Icon: AtSign, words: "mentioned you in" },
  reply: { tab: "mentions", Icon: Reply, words: "replied to you in" },
  task_assigned: { tab: "tasks", Icon: ListTodo, words: "assigned you" },
  review_requested: { tab: "tasks", Icon: Eye, words: "asked you to review" },
  changes_requested: { tab: "tasks", Icon: Undo2, words: "asked for changes in" },
  task_blocked: { tab: "tasks", Icon: Ban, words: "marked as blocked:" },
  task_unblocked: { tab: "tasks", Icon: CircleCheck, words: "is not blocked anymore" },
  lead_assigned: { tab: "leads", Icon: UserPlus, words: "gave you" },
};
