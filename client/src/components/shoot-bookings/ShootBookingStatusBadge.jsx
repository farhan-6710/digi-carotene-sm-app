import {
  SHOOT_BOOKING_STATUS_LABELS,
  SHOOT_BOOKING_STATUS_STYLES,
} from "@/constants/shoot-bookings/shootBookings";
import { cn } from "@/lib/utils";

// The status of a shoot as a coloured label
export function ShootBookingStatusBadge({ status }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase",
        SHOOT_BOOKING_STATUS_STYLES[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {SHOOT_BOOKING_STATUS_LABELS[status]}
    </span>
  );
}
