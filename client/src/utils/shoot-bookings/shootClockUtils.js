import { format } from "date-fns";

import { serializeUrlDate } from "@/utils/shared/urlDateParams";

export function toMinutes(clock) {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}

export function toClock(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  return `${hours}:${String(minutes % 60).padStart(2, "0")}`;
}

export function hasShootStarted(date, start, now = new Date()) {
  const today = serializeUrlDate(now);
  if (date !== today) return date < today;
  return toMinutes(start) <= now.getHours() * 60 + now.getMinutes();
}

/** A booked shoot that has not started yet. */
export function isUpcomingShoot(booking) {
  return booking.status === "booked" && !hasShootStarted(booking.shoot_date, booking.start_time);
}

export function formatClock(clock) {
  const minutes = toMinutes(clock);
  return format(new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60), "h:mm a");
}

/** The time of a shoot, such as "10:00 AM – 11:30 AM". */
export function formatShootTime(booking) {
  return `${formatClock(booking.start_time)} – ${formatClock(booking.end_time)}`;
}

export function formatShootDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  return format(new Date(year, month - 1, day), "MMM d, yyyy");
}

export function formatDuration(start, end) {
  const total = toMinutes(end) - toMinutes(start);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (!hours) return `${minutes}m`;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}
