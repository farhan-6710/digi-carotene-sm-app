import { useState } from "react";

import { deleteShootBooking } from "@/services/shoot-bookings/shootBookingsService";
import { errorMessage } from "@/utils/shared/errorMessage";
import { showToast } from "@/utils/shared/showToast";

/** Holds the booking to delete until the user confirms it. */
export function useShootDelete(onDeleted) {
  const [booking, setBooking] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirm = async () => {
    if (!booking) return;
    setIsDeleting(true);
    try {
      await deleteShootBooking(booking.id);
      showToast("success", "Shoot deleted.");
      setBooking(null);
      onDeleted();
    } catch (err) {
      showToast("error", errorMessage(err, "Could not delete the shoot."));
    } finally {
      setIsDeleting(false);
    }
  };

  return { booking, setBooking, isDeleting, confirm };
}
