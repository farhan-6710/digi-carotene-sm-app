import { useState } from "react";

import type { ShootBooking } from "@/features/shoot-bookings/types/types";
import { deleteShootBooking } from "@/services/production/shootBookingsService";
import { errorMessage } from "@/shared/utils/errorMessage";
import { showToast } from "@/shared/utils/showToast";

/** Holds the booking to delete until the user confirms it. */
export function useShootDelete(onDeleted: () => void) {
  const [booking, setBooking] = useState<ShootBooking | null>(null);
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
