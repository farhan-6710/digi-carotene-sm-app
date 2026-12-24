import { isDate } from "./dates";
import { clockInIndia, dateInIndia } from "./indiaTime";

// The booking rules. The booking calendar in the client has the same numbers, to show only free times.
// The database checks the travel time too
const DAY_START = 8 * 60;
const DAY_END = 22 * 60;
const STEP_MINUTES = 30;
const MIN_MINUTES = 30;
const TRAVEL_MINUTES = 30;
const DAYS_AHEAD = 60;

export const SLOT_TAKEN = { error: "That time was just booked by someone else. Please pick another slot." };

// The database's code for two shoots that overlap
export const isSlotTaken = (error) => error?.code === "23P01";

// The database gives "10:30:00", the screens use "10:30"
export const toClock = (time) => time.slice(0, 5);

function toMinutes(clock) {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}

const isClock = (value) => /^\d{2}:\d{2}$/.test(value) && toMinutes(value) % STEP_MINUTES === 0;

// The first and last day that can be booked: today in India, and 59 days later
export function getBookableDays() {
  const first = dateInIndia();
  const day = new Date(first);
  day.setUTCDate(day.getUTCDate() + DAYS_AHEAD - 1);
  return { first, last: day.toISOString().slice(0, 10) };
}

// True when a shoot at this date and time in India has begun
export function hasShootStarted(date, start) {
  const today = dateInIndia();
  return date === today ? start <= clockInIndia() : date < today;
}

// Get the times that are taken in the bookable days: [{ date, start, end }]. The database function shows
// only the times, so a client does not learn who booked them
export async function getBusySlots(supabase) {
  const { first, last } = getBookableDays();
  const { data } = await supabase.rpc("dc_fetch_shoot_busy_slots", { p_from: first, p_to: last }).throwOnError();
  return data.map((row) => ({
    date: row.shoot_date,
    start: toClock(row.start_time),
    end: toClock(row.end_time),
  }));
}

// Why this date and time can't be booked, or null when they can. busy: the taken times
export function findSlotProblem({ date, start, end }, busy) {
  const { first, last } = getBookableDays();
  if (!isDate(date) || date < first || date > last) return "That date can't be booked.";

  // A shoot needs travel time after it, and so does the one before it
  const isFree = (from, to) =>
    !busy.some(
      (slot) =>
        slot.date === date &&
        from < toMinutes(slot.end) + TRAVEL_MINUTES &&
        toMinutes(slot.start) < to + TRAVEL_MINUTES,
    );

  const from = isClock(start) ? toMinutes(start) : -1;
  if (from < DAY_START || from + MIN_MINUTES > DAY_END) return "That start time is no longer available.";
  if (hasShootStarted(date, start) || !isFree(from, from + MIN_MINUTES)) {
    return "That start time is no longer available.";
  }

  const to = isClock(end) ? toMinutes(end) : -1;
  if (to < from + MIN_MINUTES || to > DAY_END || !isFree(from, to)) return "That end time overlaps another booking.";
  return null;
}
