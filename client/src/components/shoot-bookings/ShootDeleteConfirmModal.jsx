import { formatClock, formatShootDate } from "@/utils/shoot-bookings/shootClockUtils";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";

export function ShootDeleteConfirmModal({ booking, onOpenChange, isDeleting, onConfirm }) {
  const slot = booking
    ? `${booking.client_name || "Client"}, ${formatShootDate(booking.shoot_date)}, ${formatClock(booking.start_time)} – ${formatClock(booking.end_time)}`
    : "";

  return (
    <ConfirmationModal
      open={booking !== null}
      onOpenChange={onOpenChange}
      title="Delete this shoot?"
      description={`${slot}. It is removed for the team and the client. This can't be undone.`}
      confirmLabel="Delete shoot"
      cancelLabel="Keep booking"
      confirmVariant="destructive"
      loading={isDeleting}
      onConfirm={onConfirm}
    />
  );
}
