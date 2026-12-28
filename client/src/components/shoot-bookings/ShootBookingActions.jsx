import { CheckCircle2, Pencil, Trash2, XCircle } from "lucide-react";

import { MoreMenu } from "@/components/shared/MoreMenu";
import { Button } from "@/components/ui/button";
import { isShootToComplete } from "@/utils/shoot-bookings/shootBookingListUtils";

// The buttons of one shoot, for who may change or delete shoots: "Complete" once it has started, then the rest
export function ShootBookingActions({ booking, canUpdate, canDelete, onEdit, onDelete, onStatusChange }) {
  const complete = () => onStatusChange({ booking, status: "completed" });
  const isToComplete = isShootToComplete(booking);

  return (
    // No gap on a phone, so that both buttons fit beside the name of the client
    <div className="flex items-center justify-end sm:gap-2">
      {canUpdate && isToComplete ? (
        <Button type="button" variant="outline" size="sm" onClick={complete}>
          Complete
        </Button>
      ) : null}
      <MoreMenu
        rowName={`the shoot of ${booking.client_name}`}
        actions={[
          canUpdate
            ? { label: "Edit", name: `Edit the shoot of ${booking.client_name}`, Icon: Pencil, onSelect: () => onEdit(booking) }
            : null,
          canUpdate && booking.status === "booked" && !isToComplete
            ? { label: "Mark completed", Icon: CheckCircle2, onSelect: complete }
            : null,
          canUpdate && booking.status === "booked"
            ? { label: "Cancel shoot", Icon: XCircle, onSelect: () => onStatusChange({ booking, status: "cancelled" }) }
            : null,
          canDelete
            ? {
                label: "Delete shoot",
                name: `Delete the shoot of ${booking.client_name}`,
                Icon: Trash2,
                onSelect: () => onDelete(booking),
                isDelete: true,
              }
            : null,
        ]}
      />
    </div>
  );
}
