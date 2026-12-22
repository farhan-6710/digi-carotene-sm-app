import { isUpcomingShoot } from "@/utils/shoot-bookings/shootClockUtils";

const slotKey = (booking) => `${booking.shoot_date} ${booking.start_time}`;

/** Upcoming booked shoots first (soonest first), then everything else (newest first). */
export function sortShootBookings(bookings) {
  const upcoming = bookings
    .filter(isUpcomingShoot)
    .sort((a, b) => slotKey(a).localeCompare(slotKey(b)));
  const rest = bookings
    .filter((booking) => !isUpcomingShoot(booking))
    .sort((a, b) => slotKey(b).localeCompare(slotKey(a)));
  return [...upcoming, ...rest];
}

export function countUpcomingShoots(bookings) {
  return bookings.filter(isUpcomingShoot).length;
}
