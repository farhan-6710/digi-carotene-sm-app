import { SHOOT_BOOKING_STATUS_LABELS } from "@/constants/shoot-bookings/shootBookings";
import { hasShootStarted, isUpcomingShoot } from "@/utils/shoot-bookings/shootClockUtils";

const slotKey = (booking) => `${booking.shoot_date} ${booking.start_time}`;

// Upcoming booked shoots first (soonest first), then everything else (newest first).
export function sortShootBookings(bookings) {
  const upcoming = bookings
    .filter((booking) => isUpcomingShoot(booking))
    .sort((a, b) => slotKey(a).localeCompare(slotKey(b)));
  const rest = bookings
    .filter((booking) => !isUpcomingShoot(booking))
    .sort((a, b) => slotKey(b).localeCompare(slotKey(a)));
  return [...upcoming, ...rest];
}

export function countUpcomingShoots(bookings) {
  return bookings.filter((booking) => isUpcomingShoot(booking)).length;
}

// The shoot has started, but nobody marked it as completed or cancelled yet
export function isShootToComplete(booking, now = new Date()) {
  return booking.status === "booked" && hasShootStarted(booking.shoot_date, booking.start_time, now);
}

// The shoots of each choice above the list of the team, by the value in the address
export function groupShootBookings(bookings, now = new Date()) {
  const sorted = sortShootBookings(bookings);
  return {
    booked: sorted.filter((booking) => isUpcomingShoot(booking, now)),
    "to-complete": sorted.filter((booking) => isShootToComplete(booking, now)),
    completed: sorted.filter((booking) => booking.status === "completed"),
    cancelled: sorted.filter((booking) => booking.status === "cancelled"),
  };
}

// The status of a shoot, for StatusLabel. It is orange when the person looking still has to mark it as completed
export function getShootStatus(booking, canComplete, now = new Date()) {
  if (canComplete && isShootToComplete(booking, now)) return { label: "To complete", needsYou: true };
  return { label: SHOOT_BOOKING_STATUS_LABELS[booking.status], isOn: booking.status === "booked" };
}
