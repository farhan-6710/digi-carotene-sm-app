import { ShootSlotPicker } from "@/features/shoot-bookings/components/ShootSlotPicker";
import type { ShootTimeEditDialogProps } from "@/features/shoot-bookings/types/components";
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

/** Team edit of an upcoming shoot's date and times. */
export function ShootTimeEditDialog({
  booking,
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
}: ShootTimeEditDialogProps) {
  const canSave = values.date && values.start && values.end && !isLoadingSlots;

  return (
    <Dialog open={booking !== null} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-lg! flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>Edit shoot time</DialogTitle>
          <DialogDescription>
            {booking?.client_name}: pick a new date and times. Taken times are hidden.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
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
        </div>

        <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
          <DialogClose asChild>
            <Button variant="outline" disabled={isSaving}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={onConfirm} disabled={!canSave || isSaving}>
            {isSaving ? "Saving..." : "Save time"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
