import {
  Camera, CircleCheckBig, Clapperboard, ClipboardCheck, Clock3, Handshake, ListTodo, MessageSquareWarning, PhoneCall,
} from "lucide-react";

// Two cards next to each other, equally high. The same columns in every row, so the edges line up
export const DASHBOARD_ROW_CLASS = "grid gap-x-4 gap-y-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]";

// "Needs attention" shows up to this many things of one kind one by one. More of them become one row
export const MAX_SINGLE_ROWS = 3;

// How many rows a card shows on a page
export const DASHBOARD_PAGE_SIZE = 5;

// The kinds of work in "Needs attention", in the order of its switch
export const NEEDS_YOU_AREAS = [
  { id: "tasks", label: "Tasks" },
  { id: "posts", label: "Posts" },
  { id: "plans", label: "Plans" },
  { id: "leads", label: "Leads" },
];

// How many projects "Projects behind" shows
export const PROJECTS_BEHIND_LIMIT = 5;

// Approvals for a shoot this close come first
export const URGENT_SHOOT_DAYS = 2;

// How far ahead "Next shoots" looks
export const NEXT_SHOOTS_DAYS = 7;

export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

// The icon of each kind of row
export const DASHBOARD_ICONS = {
  approval: CircleCheckBig,
  plan: Clapperboard,
  review: ClipboardCheck,
  task: ListTodo,
  followUp: PhoneCall,
  changes: MessageSquareWarning,
  post: Clock3,
  shoot: Camera,
  meeting: Handshake,
};
