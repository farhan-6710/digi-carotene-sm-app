import {
  Camera, CircleCheckBig, Clapperboard, ClipboardCheck, Clock3, Handshake, ListTodo, MessageSquareWarning, PhoneCall,
} from "lucide-react";

// How many rows "What needs you" and "Your day" show before "Show all"
export const NEEDS_YOU_LIMIT = 6;
export const YOUR_DAY_LIMIT = 8;

// Approvals for a shoot this close come first
export const URGENT_SHOOT_DAYS = 2;

// How far ahead "Next shoots" looks
export const NEXT_SHOOTS_DAYS = 7;

export const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

// The icon of each kind of row
export const TODAY_ICONS = {
  approval: CircleCheckBig,
  plan: Clapperboard,
  review: ClipboardCheck,
  task: ListTodo,
  followUps: PhoneCall,
  changes: MessageSquareWarning,
  post: Clock3,
  shoot: Camera,
  meeting: Handshake,
};
