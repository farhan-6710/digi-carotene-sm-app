import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteShootBooking } from "@/services/shoot-bookings/shootBookingsService";
import { formatShootDay } from "@/utils/production-plans/shootDay";
import { showToast } from "@/utils/shared/showToast";
import { formatShootTime } from "@/utils/shoot-bookings/shootClockUtils";

// Asks before deleting a shoot. It is open while there is a booking
export function DeleteShootDialog({ booking, onClose }) {
  const queryClient = useQueryClient();

  // Delete the shoot, then refresh the list. Also after a failure, because the shoot may already be gone
  const deleteMutation = useMutation({
    mutationFn: () => deleteShootBooking(booking.id),
    onSuccess: () => showToast("success", "Shoot deleted."),
    onError: (error) => showToast("error", error.message),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS });
      onClose();
    },
  });

  const shoot = booking
    ? `${booking.client_name || "Client"}, ${formatShootDay(booking.shoot_date)}, ${formatShootTime(booking)}`
    : "";

  return (
    <ConfirmDialog
      open={booking !== null}
      onOpenChange={onClose}
      title="Delete this shoot?"
      description={`${shoot}. It is removed for the team and the client. This can't be undone.`}
      confirmLabel="Delete shoot"
      cancelLabel="Keep booking"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
