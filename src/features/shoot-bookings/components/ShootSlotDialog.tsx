import { ShootSlotPicker } from "@/features/shoot-bookings/components/ShootSlotPicker";
import type { ShootSlotDialogProps } from "@/features/shoot-bookings/types/components";
import { formatClock, formatDuration } from "@/features/shoot-bookings/utils/shootClockUtils";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { ComboBox } from "@/shared/components/ComboBox";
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

export function ShootSlotDialog({
  open,
  onOpenChange,
  values,
  onFieldChange,
  startOptions,
  endOptions,
  busy,
  planOptions,
  isLoadingSlots,
  slotsError,
  isSaving,
  onConfirm,
}: ShootSlotDialogProps) {
  const canConfirm = values.date && values.start && values.end && !isLoadingSlots;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-lg! flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>Book a shoot slot</DialogTitle>
          <DialogDescription>
            Pick a date, then choose when the shoot starts and ends. Taken times are hidden.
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

          {planOptions.length > 0 ? (
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-muted-foreground">
                Production plan (optional)
              </span>
              <ComboBox
                value={values.planId}
                onChange={(val) => onFieldChange("planId", val)}
                options={planOptions}
                placeholder="Link this shoot to a plan..."
                listTitle="Production plans"
                emptyMessage="No production plans yet."
                disabled={isSaving}
              />
            </div>
          ) : null}

          <label className="block text-xs font-semibold text-muted-foreground">
            Notes for the team
            <textarea
              value={values.notes}
              onChange={(e) => onFieldChange("notes", e.target.value)}
              placeholder="Location, products to shoot, people involved..."
              className={formFieldClassName}
              rows={2}
              disabled={isSaving}
            />
          </label>
        </div>

        <DialogFooter className="shrink-0 border-t border-border/60 pt-4 sm:items-center">
          {values.date && values.start && values.end ? (
            <p className="mr-auto text-xs text-muted-foreground">
              {formatClock(values.start)} – {formatClock(values.end)} ·{" "}
              {formatDuration(values.start, values.end)}
            </p>
          ) : null}
          <DialogClose asChild>
            <Button variant="outline" disabled={isSaving}>
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={onConfirm} disabled={!canConfirm || isSaving}>
            {isSaving ? "Booking..." : "Confirm slot"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
