import { useState } from "react";

import { SHOOT_BOOKING_STATUS_PARAM } from "@/constants/shoot-bookings/shootBookings";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { sortShootBookings } from "@/utils/shoot-bookings/shootBookingListUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const STATUS_VALUES = ["all", "booked", "completed", "cancelled"];

// The status filter, kept in the address, and the search on client, plan and notes. Used by the team and the client page
export function useShootBookingFilters(bookings) {
  const [status, setStatus] = useUrlParam(SHOOT_BOOKING_STATUS_PARAM, "all", STATUS_VALUES);
  const [searchQuery, setSearchQuery] = useState("");

  const matches = bookings.filter(
    (booking) =>
      (status === "all" || booking.status === status) &&
      matchesTableSearch(searchQuery, [booking.client_name, booking.plan_name, booking.notes]),
  );

  return { status, setStatus, searchQuery, setSearchQuery, filtered: sortShootBookings(matches) };
}
