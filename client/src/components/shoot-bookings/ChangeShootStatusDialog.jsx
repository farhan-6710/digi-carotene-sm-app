import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, CalendarX } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { SHOOT_BOOKING_STATUS_LABELS } from "@/constants/shoot-bookings/shootBookings";
import { updateShootBookingStatus } from "@/services/shoot-bookings/shootBookingsService";
import { formatShootDay } from "@/utils/production-plans/shootDay";
import { showToast } from "@/utils/shared/showToast";
import { formatShootTime } from "@/utils/shoot-bookings/shootTimes";

// Asks before a shoot is completed or cancelled. It is open while there is a change: { booking, status }
export function ChangeShootStatusDialog({ change, onClose }) {
  const queryClient = useQueryClient();
  const isCancel = change?.status === "cancelled";

  // Save the status, then refresh the list. Also after a failure, because someone else may have changed it
  const statusMutation = useMutation({
    mutationFn: () => updateShootBookingStatus(change.booking.id, change.status),
    onSuccess: () =>
      showToast("success", `Shoot marked ${SHOOT_BOOKING_STATUS_LABELS[change.status].toLowerCase()}.`),
    onError: (error) => showToast("error", error.message),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS });
      onClose();
    },
  });

  const shoot = change ? `${formatShootDay(change.booking.shoot_date)}, ${formatShootTime(change.booking)}` : "";

  return (
    <ConfirmationModal
      open={change !== null}
      onOpenChange={onClose}
      icon={isCancel ? CalendarX : CalendarCheck}
      title={isCancel ? "Cancel this shoot?" : "Mark shoot as completed?"}
      description={
        isCancel
          ? `${shoot}. The slot will be freed for others to book. This can't be undone.`
          : `${shoot}. You then find it under Completed.`
      }
      confirmLabel={isCancel ? "Cancel shoot" : "Mark completed"}
      cancelLabel={isCancel ? "Keep booking" : "Cancel"}
      confirmVariant={isCancel ? "destructive" : "primary"}
      loading={statusMutation.isPending}
      onConfirm={() => statusMutation.mutate()}
    />
  );
}
