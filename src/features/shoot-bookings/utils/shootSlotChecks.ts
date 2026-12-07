import type {
  ShootBusySlot,
  ShootSlotSelection,
} from "@/features/shoot-bookings/types/types";
import {
  getBookableRange,
  getEndOptions,
  getStartOptions,
} from "@/features/shoot-bookings/utils/shootSlotUtils";

export function isDateBookable(date: string, busy: ShootBusySlot[], now = new Date()) {
  const { first, last } = getBookableRange(now);
  if (date < first || date > last) return false;
  return getStartOptions(date, busy, now).length > 0;
}

/** Same checks the picker applies, run again right before saving. */
export function getShootSlotError(
  selection: ShootSlotSelection,
  busy: ShootBusySlot[],
  now = new Date(),
): string | null {
  const { date, start, end } = selection;
  if (!date || !start || !end) return "Pick a date, start time and end time.";
  const { first, last } = getBookableRange(now);
  if (date < first || date > last) return "That date can't be booked.";
  if (!getStartOptions(date, busy, now).includes(start)) {
    return "That start time is no longer available.";
  }
  if (!getEndOptions(date, start, busy).includes(end)) {
    return "That end time overlaps another booking.";
  }
  return null;
}
