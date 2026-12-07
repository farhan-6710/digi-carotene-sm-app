import { CheckCircle2, Pencil, XCircle } from "lucide-react";

import { SHOOT_ACTION_BUTTON_CLASS } from "@/features/shoot-bookings/constants/shootBookings";
import type { ShootBookingActionsProps } from "@/features/shoot-bookings/types/components";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Edit / complete / cancel buttons for one booking row. */
export function ShootBookingActions({
  booking,
  hasStarted,
  canComplete,
  canCancel,
  onEdit,
  onStatusChange,
}: ShootBookingActionsProps) {
  const isOpen = booking.status === "booked";

  return (
    <div className="flex justify-end gap-1">
      {isOpen && onEdit && !hasStarted ? (
        <Button
          variant="ghost"
          size="icon"
          className={SHOOT_ACTION_BUTTON_CLASS}
          onClick={() => onEdit(booking)}
        >
          <Pencil className="size-3.5" />
          <span className="sr-only">Edit shoot time</span>
        </Button>
      ) : null}
      {isOpen && canComplete ? (
        <Button
          variant="ghost"
          size="icon"
          className={SHOOT_ACTION_BUTTON_CLASS}
          onClick={() => onStatusChange({ booking, status: "completed" })}
        >
          <CheckCircle2 className="size-3.5" />
          <span className="sr-only">Mark completed</span>
        </Button>
      ) : null}
      {isOpen && canCancel && (canComplete || !hasStarted) ? (
        <Button
          variant="ghost"
          size="icon"
          className={cn(SHOOT_ACTION_BUTTON_CLASS, "hover:text-destructive")}
          onClick={() => onStatusChange({ booking, status: "cancelled" })}
        >
          <XCircle className="size-3.5" />
          <span className="sr-only">Cancel shoot</span>
        </Button>
      ) : null}
    </div>
  );
}
