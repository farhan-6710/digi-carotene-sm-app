// The booking rules, to show only free times. The server checks them again with the same numbers (lib/shootSlots.js)
/** Studio hours a client can book within (24h "HH:mm"). */
export const SHOOT_DAY_START = "08:00";
export const SHOOT_DAY_END = "22:00";
/** Start/end times move in these steps. */
export const SHOOT_STEP_MINUTES = 30;
export const SHOOT_MIN_DURATION_MINUTES = 30;
/** Travel time the team needs after each shoot before the next one can start. Keep in sync with migration 099. */
export const SHOOT_TRAVEL_BUFFER_MINUTES = 30;
/** How far ahead (days, including today) a client can book. */
export const SHOOT_BOOKING_DAYS_AHEAD = 60;

export const SHOOT_BOOKINGS_PATH = "/team-portal/shoot-bookings";
export const SHOOT_BOOKING_STATUS_PARAM = "status";

export const SHOOT_BOOKING_STATUS_LABELS = {
  booked: "Booked",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const SHOOT_BOOKING_STATUS_STYLES = {
  booked: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20",
  completed:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  cancelled:
    "bg-muted text-muted-foreground border-border",
};

export const shootBookingStatusFilterOptions = [
  { value: "all", label: "All statuses" },
  { value: "booked", label: "Booked" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export const SHOOT_ACTION_BUTTON_CLASS =
  "size-8 rounded-lg text-muted-foreground hover:text-foreground";

// Column widths and columns of the shoots table in the client portal
export const SHOOT_BOOKINGS_TABLE = {
  gridClass:
    "grid-cols-[minmax(0,1.2fr)_minmax(0,1.3fr)_minmax(0,0.6fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_5rem]",
  columns: [
    { label: "DATE" },
    { label: "TIME" },
    { label: "LENGTH" },
    { label: "PLAN" },
    { label: "STATUS" },
    { label: "ACTIONS", align: "right" },
  ],
};

// Column widths and columns of the shoots table for the team, with the client
export const TEAM_SHOOT_BOOKINGS_TABLE = {
  gridClass:
    "grid-cols-[minmax(0,1.2fr)_minmax(0,1.1fr)_minmax(0,1.3fr)_minmax(0,1.1fr)_minmax(0,0.8fr)_9rem]",
  columns: [
    { label: "CLIENT" },
    { label: "DATE" },
    { label: "TIME" },
    { label: "PLAN" },
    { label: "STATUS" },
    { label: "ACTIONS", align: "right" },
  ],
};
