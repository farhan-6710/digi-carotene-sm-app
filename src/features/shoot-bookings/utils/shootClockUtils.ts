import { format } from "date-fns";

import { serializeUrlDate } from "@/shared/utils/urlDateParams";

export function toMinutes(clock: string): number {
  const [hours, minutes] = clock.split(":").map(Number);
  return hours * 60 + minutes;
}

export function toClock(minutes: number): string {
  const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
  return `${hours}:${String(minutes % 60).padStart(2, "0")}`;
}

export function hasShootStarted(date: string, start: string, now = new Date()) {
  const today = serializeUrlDate(now);
  if (date !== today) return date < today;
  return toMinutes(start) <= now.getHours() * 60 + now.getMinutes();
}

export function formatClock(clock: string): string {
  const minutes = toMinutes(clock);
  return format(new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60), "h:mm a");
}

export function formatShootDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return format(new Date(year, month - 1, day), "MMM d, yyyy");
}

export function formatDuration(start: string, end: string): string {
  const total = toMinutes(end) - toMinutes(start);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (!hours) return `${minutes}m`;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}
