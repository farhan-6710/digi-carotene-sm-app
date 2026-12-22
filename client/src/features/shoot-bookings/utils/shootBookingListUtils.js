import { hasShootStarted } from "@/features/shoot-bookings/utils/shootClockUtils";

const slotKey = (booking) => `${booking.shoot_date} ${booking.start_time}`;

const isUpcoming = (booking) =>
  booking.status === "booked" && !hasShootStarted(booking.shoot_date, booking.start_time);

/** Upcoming booked shoots first (soonest first), then everything else (newest first). */
export function sortShootBookings(bookings) {
  const upcoming = bookings
    .filter(isUpcoming)
    .sort((a, b) => slotKey(a).localeCompare(slotKey(b)));
  const rest = bookings
    .filter((booking) => !isUpcoming(booking))
    .sort((a, b) => slotKey(b).localeCompare(slotKey(a)));
  return [...upcoming, ...rest];
}

export function countUpcomingShoots(bookings) {
  return bookings.filter(isUpcoming).length;
}
