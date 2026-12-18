import type { ShootDeleteConfirmModalProps } from "@/features/shoot-bookings/types/components";
import { formatClock, formatShootDate } from "@/features/shoot-bookings/utils/shootClockUtils";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

export function ShootDeleteConfirmModal({ booking, onOpenChange, isDeleting, onConfirm }: ShootDeleteConfirmModalProps) {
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
