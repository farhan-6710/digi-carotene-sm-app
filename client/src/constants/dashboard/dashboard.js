import {
  Camera, CircleCheckBig, Clapperboard, ClipboardCheck, Clock3, Handshake, ListTodo, MessageSquareWarning, PhoneCall,
} from "lucide-react";

// "What needs you" shows up to this many things of one kind one by one. More of them become one row
export const MAX_SINGLE_ROWS = 3;

// How many rows "Today" and "Next shoots" show on a page
export const DASHBOARD_PAGE_SIZE = 5;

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
