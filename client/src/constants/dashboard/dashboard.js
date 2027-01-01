import {
  Camera, CircleCheckBig, Clapperboard, ClipboardCheck, Clock3, Handshake, ListTodo, MessageSquareWarning, PhoneCall,
} from "lucide-react";

// A wide column with the main work and a narrow one beside it. Each stacks its own cards, so no card is stretched.
// On a phone both columns fall away and the cards stand below each other. There "max-lg:order-…" moves a card
export const DASHBOARD_COLUMNS_CLASS =
  "grid grid-cols-1 items-start gap-section lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]";
export const DASHBOARD_COLUMN_CLASS = "contents lg:flex lg:min-w-0 lg:flex-col lg:gap-section";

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

// How many days the line of "New leads" shows
export const TREND_DAYS = 30;

// The colours in the pictures of the number cards, the same in every card: green is done, teal is planned, amber is for
// today or waits for a yes, red is overdue, and grey is the rest
export const PART_COLORS = {
  done: "var(--success)",
  planned: "var(--chart-1)",
  today: "var(--warning)",
  overdue: "var(--destructive)",
  noDate: "var(--track)",
};

// One red in three steps: the longer something is overdue, the stronger
export const OVERDUE_COLORS = {
  short: "color-mix(in srgb, var(--destructive) 40%, var(--card))",
  medium: "color-mix(in srgb, var(--destructive) 70%, var(--card))",
  long: "var(--destructive)",
};

// How many projects "Projects behind" shows
export const PROJECTS_BEHIND_LIMIT = 5;

// Approvals for a shoot this close come first
export const URGENT_SHOOT_DAYS = 2;

// How far ahead "Next shoots" looks
export const NEXT_SHOOTS_DAYS = 7;

export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

// The tint of each kind of row: amber waits for a yes or a change, blue is an appointment, teal is work to do
const WAITING_TINT = "bg-warning/10 text-warning";
const APPOINTMENT_TINT = "bg-info/10 text-info";
const WORK_TINT = "bg-primary/10 text-primary";
export const DASHBOARD_TINTS = {
  approval: WAITING_TINT,
  plan: WAITING_TINT,
  review: WAITING_TINT,
  changes: WAITING_TINT,
  followUp: APPOINTMENT_TINT,
  shoot: APPOINTMENT_TINT,
  meeting: APPOINTMENT_TINT,
  task: WORK_TINT,
  post: WORK_TINT,
};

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
