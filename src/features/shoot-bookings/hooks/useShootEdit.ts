import { useMemo, useState } from "react";

import { useShootBusySlots } from "@/features/shoot-bookings/hooks/useShootBusySlots";
import type { ShootBooking, ShootEditValues, ShootSlotSelection } from "@/features/shoot-bookings/types/types";
import { hasShootStarted } from "@/features/shoot-bookings/utils/shootClockUtils";
import { getShootSlotError } from "@/features/shoot-bookings/utils/shootSlotChecks";
import {
  busyWithout,
  getEndOptions,
  getStartOptions,
} from "@/features/shoot-bookings/utils/shootSlotUtils";
import { updateShootBooking } from "@/services/production/shootBookingsService";
import { showToast } from "@/shared/utils/showToast";

const EMPTY_VALUES: ShootEditValues = { date: "", start: "", end: "", notes: "" };

const slotOf = (booking: ShootBooking): ShootSlotSelection => ({
  date: booking.shoot_date,
  start: booking.start_time,
  end: booking.end_time,
});

const isUpcoming = (booking: ShootBooking) =>
  booking.status === "booked" && !hasShootStarted(booking.shoot_date, booking.start_time);

/** Team edits a shoot's notes, and its time while it is upcoming. Its own current slot is not counted as taken. */
export function useShootEdit(onSaved: () => void) {
  const [booking, setBooking] = useState<ShootBooking | null>(null);
  const [values, setValues] = useState<ShootEditValues>(EMPTY_VALUES);
  const [isSaving, setIsSaving] = useState(false);
  const canEditTime = booking !== null && isUpcoming(booking);
  const availability = useShootBusySlots(canEditTime);

  const busy = useMemo(
    () => (booking ? busyWithout(availability.busy, slotOf(booking)) : []),
    [booking, availability.busy],
  );
  const startOptions = useMemo(
    () => (values.date ? getStartOptions(values.date, busy) : []),
    [values.date, busy],
  );
  const endOptions = useMemo(
    () => getEndOptions(values.date, values.start, busy),
    [values.date, values.start, busy],
  );

  const openEdit = (next: ShootBooking) => {
    setValues({ ...slotOf(next), notes: next.notes ?? "" });
    setBooking(next);
  };

  const onOpenChange = (open: boolean) => {
    if (!open) setBooking(null);
  };

  const onFieldChange = (field: keyof ShootEditValues, value: string) => {
    setValues((prev) => {
      if (field === "date") return { ...prev, date: value, start: "", end: "" };
      if (field === "start") return { ...prev, start: value, end: "" };
      return { ...prev, [field]: value };
    });
  };

  const confirm = async () => {
    if (!booking) return;
    const original = slotOf(booking);
    const timeChanged =
      canEditTime &&
      (values.date !== original.date || values.start !== original.start || values.end !== original.end);
    if (!timeChanged && values.notes.trim() === (booking.notes ?? "")) {
      setBooking(null);
      return;
    }

    setIsSaving(true);
    try {
      if (timeChanged) {
        const fresh = await availability.reload();
        if (!fresh) return;
        const slotError = getShootSlotError(values, busyWithout(fresh, original));
        if (slotError) {
          showToast("error", slotError);
          setValues((prev) => ({ ...prev, start: "", end: "" }));
          return;
        }
      }
      await updateShootBooking(booking.id, values.notes, timeChanged ? values : null);
      showToast("success", "Shoot updated.");
      setBooking(null);
      onSaved();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not update the shoot.");
      if (timeChanged) void availability.reload();
    } finally {
      setIsSaving(false);
    }
  };

  return {
    booking,
    canEditTime,
    openEdit,
    onOpenChange,
    values,
    onFieldChange,
    startOptions,
    endOptions,
    busy,
    isLoadingSlots: availability.isLoading,
    slotsError: availability.error,
    isSaving,
    confirm,
  };
}
