import {
  Camera, CircleCheckBig, Clapperboard, ClipboardCheck, Clock3, Handshake, ListTodo, MessageSquareWarning, PhoneCall,
} from "lucide-react";

import { TEAM_HOME } from "@/constants/routes/authRoutes";

// The two tabs of Home. The open one is in the address
export const HOME_TAB_PARAM = "tab";
export const HOME_TABS = [
  { id: "today", label: "Today", to: TEAM_HOME },
  { id: "month", label: "This month", to: `${TEAM_HOME}?${HOME_TAB_PARAM}=month` },
];

// "What needs you" shows up to this many things of one kind one by one. More of them become one row
export const MAX_SINGLE_ROWS = 3;

// How many rows "Your day" shows before "Show all"
export const YOUR_DAY_LIMIT = 8;

// Approvals for a shoot this close come first
export const URGENT_SHOOT_DAYS = 2;

// How far ahead "Next shoots" looks
export const NEXT_SHOOTS_DAYS = 7;

export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

// The icon of each kind of row
export const HOME_ICONS = {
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
