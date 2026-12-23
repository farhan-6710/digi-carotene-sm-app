import { CheckCircle2, MoreHorizontal, Pencil, Trash2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { isShootToComplete } from "@/utils/shoot-bookings/shootBookingListUtils";

// The buttons of one shoot for admins and managers: "Complete" once it has started, the rest in a "More" menu
export function ShootBookingActions({ booking, onEdit, onDelete, onStatusChange }) {
  const complete = () => onStatusChange({ booking, status: "completed" });
  const isToComplete = isShootToComplete(booking);

  return (
    // No gap on a phone, so that both buttons fit beside the name of the client
    <div className="flex items-center justify-end sm:gap-2">
      {isToComplete ? (
        <Button type="button" variant="outline" size="sm" onClick={complete}>
          Complete
        </Button>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={`More for the shoot of ${booking.client_name}`}>
            <MoreHorizontal aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => onEdit(booking)}>
            <Pencil aria-hidden="true" />
            Edit
          </DropdownMenuItem>
          {booking.status === "booked" && !isToComplete ? (
            <DropdownMenuItem onSelect={complete}>
              <CheckCircle2 aria-hidden="true" />
              Mark completed
            </DropdownMenuItem>
          ) : null}
          {booking.status === "booked" ? (
            <DropdownMenuItem onSelect={() => onStatusChange({ booking, status: "cancelled" })}>
              <XCircle aria-hidden="true" />
              Cancel shoot
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem className="text-destructive" onSelect={() => onDelete(booking)}>
            <Trash2 aria-hidden="true" />
            Delete shoot
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
