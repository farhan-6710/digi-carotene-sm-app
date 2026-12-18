import { ShootSlotPicker } from "@/features/shoot-bookings/components/ShootSlotPicker";
import type { ShootEditDialogProps } from "@/features/shoot-bookings/types/components";
import { formatClock, formatShootDate } from "@/features/shoot-bookings/utils/shootClockUtils";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

/** Team edit of a shoot: date and times while it is upcoming, notes at any time. */
export function ShootEditDialog({
  booking,
  canEditTime,
  onOpenChange,
  values,
  onFieldChange,
  startOptions,
  endOptions,
  busy,
  isLoadingSlots,
  slotsError,
  isSaving,
  onConfirm,
}: ShootEditDialogProps) {
  const canSave = !canEditTime || (values.date && values.start && values.end && !isLoadingSlots);

  return (
    <Dialog open={booking !== null} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-lg! flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>Edit shoot</DialogTitle>
          <DialogDescription>
            {canEditTime
              ? `${booking?.client_name}: change the date, times or notes. Taken times are hidden.`
              : `${booking?.client_name}: only the notes can change, because this shoot is no longer upcoming.`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
          {canEditTime ? (
            <ShootSlotPicker
              values={values}
              onFieldChange={onFieldChange}
              startOptions={startOptions}
              endOptions={endOptions}
              busy={busy}
              isLoadingSlots={isLoadingSlots}
              slotsError={slotsError}
              disabled={isSaving}
            />
          ) : booking ? (
            <p className="text-sm text-muted-foreground">
              {formatShootDate(booking.shoot_date)}, {formatClock(booking.start_time)} – {formatClock(booking.end_time)}
            </p>
          ) : null}

          <label className="block text-xs font-semibold text-muted-foreground">
            Notes
            <textarea
              value={values.notes}
              onChange={(event) => onFieldChange("notes", event.target.value)}
              placeholder="Location, products to shoot, people involved..."
              className={formFieldClassName}
              rows={2}
              disabled={isSaving}
            />
          </label>
        </div>

        <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
          <DialogClose asChild>
            <Button variant="outline" disabled={isSaving}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={onConfirm} disabled={!canSave || isSaving}>
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
