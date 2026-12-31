import {
  AtSign,
  Ban,
  CalendarCheck,
  CalendarClock,
  CalendarX,
  Camera,
  CircleCheck,
  Clapperboard,
  Eye,
  ListTodo,
  MessageSquare,
  Reply,
  Undo2,
  UserPlus,
} from "lucide-react";

// The tabs of the Notifications page. needs: the permission to see it
export const NOTIFICATION_TABS = [
  { id: "all", label: "All" },
  { id: "mentions", label: "Mentions" },
  { id: "tasks", label: "Tasks" },
  { id: "plans", label: "Plans and shoots", needs: "productionPlans.read" },
  { id: "leads", label: "Leads", needs: "leads.read" },
];

// The tabs for a client
export const CLIENT_NOTIFICATION_TAB_IDS = ["all", "tasks", "plans"];

// For each type: its tab, its icon and the words between the person and what it is about,
// such as "Asha mentioned you in Festival reel". Without a person it starts with the thing: "Logo is not blocked anymore"
export const NOTIFICATION_TYPES = {
  mention: { tab: "mentions", Icon: AtSign, words: "mentioned you in" },
  reply: { tab: "mentions", Icon: Reply, words: "replied to you in" },
  task_assigned: { tab: "tasks", Icon: ListTodo, words: "assigned you" },
  review_requested: { tab: "tasks", Icon: Eye, words: "asked you to review" },
  changes_requested: { tab: "tasks", Icon: Undo2, words: "asked for changes in" },
  task_blocked: { tab: "tasks", Icon: Ban, words: "marked as blocked:" },
  task_unblocked: { tab: "tasks", Icon: CircleCheck, wordsWithoutPerson: "is not blocked anymore" },
  task_due: { tab: "tasks", Icon: CalendarClock, wordsWithoutPerson: "is due today" },
  plan_assigned: { tab: "plans", Icon: Clapperboard, words: "put you on the plan" },
  plan_approved: { tab: "plans", Icon: CircleCheck, words: "gave the last approval for" },
  content_rejected: { tab: "plans", Icon: Undo2, words: "rejected content in" },
  shoot_booked: { tab: "plans", Icon: Camera, words: "booked a shoot:" },
  shoot_moved: { tab: "plans", Icon: CalendarClock, words: "moved a shoot, now:" },
  shoot_cancelled: { tab: "plans", Icon: CalendarX, words: "cancelled a shoot:" },
  shoot_completed: { tab: "plans", Icon: CalendarCheck, words: "marked a shoot as completed:" },
  approval_needed: { tab: "plans", Icon: Clapperboard, words: "asks you to approve" },
  comment: { tab: "tasks", Icon: MessageSquare, words: "commented on" },
  lead_assigned: { tab: "leads", Icon: UserPlus, words: "gave you", wordsWithoutPerson: "came in for you" },
};
