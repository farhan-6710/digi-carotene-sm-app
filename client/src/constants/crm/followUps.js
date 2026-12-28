// What the address keeps: the open tab, the kind of work, the order and the day
export const FOLLOW_UPS_TAB_PARAM = "tab";
export const FOLLOW_UPS_SHOW_PARAM = "show";
export const FOLLOW_UPS_ORDER_PARAM = "order";
export const FOLLOW_UPS_DAY_PARAM = "day";

export const FOLLOW_UPS_TABS = [
  { id: "todo", label: "To do", description: "See who to contact today, and which leads have gone quiet." },
  { id: "activity", label: "Last contact", description: "See when each lead was last contacted." },
  { id: "all", label: "Tasks, calls, meetings", description: "Find any task, call or meeting with a lead, open or done." },
];

// Whose leads: my own or those of everyone. Anything else is the id of a member
export const SCOPE_ME = "me";
export const SCOPE_ALL = "all";

export const FOLLOW_UP_KINDS = ["late", "meeting", "today", "new"];

export const FOLLOW_UPS_TITLES = {
  late: "Late follow-ups",
  meeting: "Meetings today",
  today: "Due today",
  new: "New leads",
};

export const FOLLOW_UPS_ORDER_OPTIONS = [
  { value: "urgent", label: "Longest late first" },
  { value: "newest", label: "Shortest late first" },
  { value: "value", label: "Highest deal value" },
];

// The list of leads by their last contact
export const LAST_CONTACT_SHOW_OPTIONS = [
  { value: "latest", label: "Latest first" },
  { value: "cold", label: "Going cold" },
];

// Column widths of the to-do list, with and without the owner
export const FOLLOW_UPS_GRID_CLASS = "md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.2fr)_15rem]";
export const FOLLOW_UPS_OWNER_GRID_CLASS =
  "md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.7fr)_15rem]";

export const LAST_CONTACT_TABLE = {
  gridClass: "md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)]",
  columns: [
    { label: "Lead" },
    { label: "Stage" },
    { label: "Last contact" },
    { label: "Next follow-up" },
    { label: "Owner" },
  ],
};
