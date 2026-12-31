// The booking rules, to show only free times. The server checks them again with the same numbers (lib/shootSlots.js)
// Studio hours a client can book within (24h "HH:mm").
export const SHOOT_DAY_START = "08:00";
export const SHOOT_DAY_END = "22:00";
// Start/end times move in these steps.
export const SHOOT_STEP_MINUTES = 30;
export const SHOOT_MIN_DURATION_MINUTES = 30;
// Travel time the team needs after each shoot before the next one can start. Keep in sync with the rule
// of the table dc_shoot_bookings in supabase/migrations/001_tables.sql.
export const SHOOT_TRAVEL_BUFFER_MINUTES = 30;
// How far ahead (days, including today) a client can book.
export const SHOOT_BOOKING_DAYS_AHEAD = 60;

export const SHOOT_BOOKING_STATUS_PARAM = "status";

export const SHOOT_BOOKING_STATUS_LABELS = {
  booked: "Booked",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const shootBookingStatusFilterOptions = [
  { value: "all", label: "All statuses" },
  { value: "booked", label: "Booked" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

// The choices above the list of the team
export const SHOOTS_SHOW_OPTIONS = [
  { value: "booked", label: "Upcoming", emptyMessage: "No shoots coming up. Clients book them in their portal." },
  { value: "to-complete", label: "To complete", emptyMessage: "No past shoot is still open." },
  { value: "completed", label: "Completed", emptyMessage: "No completed shoots yet." },
  { value: "cancelled", label: "Cancelled", emptyMessage: "No cancelled shoots." },
];

// Column widths, without and with buttons, and columns of the shoots table in the client portal
export const SHOOT_BOOKINGS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.6fr)_minmax(0,0.8fr)]",
  gridClassWithActions: "grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1.6fr)_minmax(0,0.8fr)_9rem]",
  columns: [{ label: "Date" }, { label: "Time" }, { label: "Plan and notes" }, { label: "Status" }],
};

// Column widths, without and with buttons, and columns of the shoots table for the team, with the client
export const TEAM_SHOOT_BOOKINGS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.4fr)_7rem]",
  gridClassWithActions: "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1.4fr)_7rem_8.5rem]",
  columns: [
    { label: "Client" },
    { label: "Date" },
    { label: "Time" },
    { label: "Plan and notes" },
    { label: "Status" },
  ],
};
