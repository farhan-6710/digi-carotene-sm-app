import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ShootNotesField } from "@/components/shoot-bookings/ShootNotesField";
import { ShootSlotPicker } from "@/components/shoot-bookings/ShootSlotPicker";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateShootBooking } from "@/services/shoot-bookings/shootBookingsService";
import { showToast } from "@/utils/shared/showToast";
import { formatShootDate, formatShootTime, isUpcomingShoot } from "@/utils/shoot-bookings/shootClockUtils";
import { withShootField } from "@/utils/shoot-bookings/shootSlotUtils";

// The fields and buttons inside EditShootDialog: the date and time of an upcoming shoot, and the notes of any shoot
export function EditShootForm({ booking, onClose }) {
  const queryClient = useQueryClient();
  const savedSlot = { date: booking.shoot_date, start: booking.start_time, end: booking.end_time };
  const savedNotes = booking.notes ?? "";
  const [form, setForm] = useState({ ...savedSlot, notes: savedNotes });
  const changeField = (field, value) => setForm((current) => withShootField(current, field, value));
  const canEditTime = isUpcomingShoot(booking);

  const isSameTime = form.date === savedSlot.date && form.start === savedSlot.start && form.end === savedSlot.end;
  const hasChanges = !isSameTime || form.notes.trim() !== savedNotes;

  // Save the shoot. The server checks that a new time is still free
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () =>
      updateShootBooking(booking.id, {
        shoot_date: form.date,
        start_time: form.start,
        end_time: form.end,
        notes: form.notes,
      }),
    onSuccess: () => {
      showToast("success", "Shoot updated.");
      onClose();
    },
    onError: (error) => {
      showToast("error", error.message);
      // 409: the time is taken, so another one must be picked
      if (error.status === 409) setForm((current) => ({ ...current, start: "", end: "" }));
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS }),
  });
  const isSaving = saveMutation.isPending;

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>Edit shoot</DialogTitle>
        <DialogDescription>
          {booking.client_name}:{" "}
          {canEditTime
            ? "change the date, times or notes. Taken times are hidden."
            : "only the notes can change, because this shoot is no longer upcoming."}
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
        {canEditTime ? (
          <ShootSlotPicker form={form} onFieldChange={changeField} ownSlot={savedSlot} disabled={isSaving} />
        ) : (
          <p className="text-sm text-muted-foreground">
            {formatShootDate(booking.shoot_date)}, {formatShootTime(booking)}
          </p>
        )}
        <ShootNotesField
          label="Notes"
          value={form.notes}
          onChange={(notes) => changeField("notes", notes)}
          disabled={isSaving}
        />
      </div>

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button
          onClick={() => (hasChanges ? saveMutation.mutate() : onClose())}
          disabled={!form.date || !form.start || !form.end || isSaving}
        >
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : "Save changes"}
        </Button>
      </DialogFooter>
    </>
  );
}
