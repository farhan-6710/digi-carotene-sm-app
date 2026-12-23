import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { FormSheet } from "@/components/shared/FormSheet";
import { ShootNotesField } from "@/components/shoot-bookings/ShootNotesField";
import { ShootSlotPicker } from "@/components/shoot-bookings/ShootSlotPicker";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateShootBooking } from "@/services/shoot-bookings/shootBookingsService";
import { formatShootDay } from "@/utils/production-plans/shootDay";
import { showToast } from "@/utils/shared/showToast";
import { formatShootTime, isUpcomingShoot } from "@/utils/shoot-bookings/shootClockUtils";
import { withShootField } from "@/utils/shoot-bookings/shootSlotUtils";

// Edits a shoot, for the team: the date and time while it is still ahead, and the notes of any shoot
export function EditShootFormSheet({ booking, onClose }) {
  const queryClient = useQueryClient();
  const savedSlot = { date: booking.shoot_date, start: booking.start_time, end: booking.end_time };
  const [savedForm] = useState({ ...savedSlot, notes: booking.notes ?? "" });
  const [form, setForm] = useState(savedForm);
  const changeField = (field, value) => setForm((current) => withShootField(current, field, value));
  const canEditTime = isUpcomingShoot(booking);
  const hasChanges = JSON.stringify(form) !== JSON.stringify(savedForm);

  // Save the shoot. The server checks that a new time is still free
  const saveMutation = useMutation({
    mutationFn: () =>
      updateShootBooking(booking.id, {
        shoot_date: form.date,
        start_time: form.start,
        end_time: form.end,
        notes: form.notes,
      }),
    onSuccess: () => {
      showToast("success", "Shoot saved.");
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
    <FormSheet
      title="Edit shoot"
      description={`${booking.client_name}, ${formatShootDay(booking.shoot_date)}, ${formatShootTime(booking)}`}
      hasUnsavedChanges={hasChanges}
      isSaving={isSaving}
      canSave={Boolean(form.date && form.start && form.end)}
      onSave={() => (hasChanges ? saveMutation.mutate() : onClose())}
      onClose={onClose}
    >
      {canEditTime ? (
        <ShootSlotPicker form={form} onFieldChange={changeField} ownSlot={savedSlot} disabled={isSaving} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Only the notes can change, because this shoot is no longer ahead.
        </p>
      )}
      <ShootNotesField
        label="Notes"
        value={form.notes}
        onChange={(notes) => changeField("notes", notes)}
        disabled={isSaving}
      />
    </FormSheet>
  );
}
