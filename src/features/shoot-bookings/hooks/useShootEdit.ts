import { useMemo, useState } from "react";

import { useShootBusySlots } from "@/features/shoot-bookings/hooks/useShootBusySlots";
import type { ShootBooking, ShootSlotSelection } from "@/features/shoot-bookings/types/types";
import { getShootSlotError } from "@/features/shoot-bookings/utils/shootSlotChecks";
import {
  busyWithout,
  getEndOptions,
  getStartOptions,
} from "@/features/shoot-bookings/utils/shootSlotUtils";
import { updateShootBookingTime } from "@/services/production/shootBookingsService";
import { showToast } from "@/shared/utils/showToast";

const EMPTY_SLOT: ShootSlotSelection = { date: "", start: "", end: "" };

const slotOf = (booking: ShootBooking): ShootSlotSelection => ({
  date: booking.shoot_date,
  start: booking.start_time,
  end: booking.end_time,
});

/** Team edits an upcoming shoot's time. Its own current slot is not counted as taken. */
export function useShootTimeEdit(onSaved: () => void) {
  const [booking, setBooking] = useState<ShootBooking | null>(null);
  const [values, setValues] = useState<ShootSlotSelection>(EMPTY_SLOT);
  const [isSaving, setIsSaving] = useState(false);
  const availability = useShootBusySlots(booking !== null);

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
    setValues(slotOf(next));
    setBooking(next);
  };

  const onOpenChange = (open: boolean) => {
    if (!open) setBooking(null);
  };

  const onFieldChange = (field: keyof ShootSlotSelection, value: string) => {
    setValues((prev) => {
      if (field === "date") return { ...prev, date: value, start: "", end: "" };
      if (field === "start") return { ...prev, start: value, end: "" };
      return { ...prev, end: value };
    });
  };

  const confirm = async () => {
    if (!booking) return;
    const original = slotOf(booking);
    if (
      values.date === original.date &&
      values.start === original.start &&
      values.end === original.end
    ) {
      setBooking(null);
      return;
    }

    setIsSaving(true);
    try {
      const fresh = await availability.reload();
      if (!fresh) return;
      const slotError = getShootSlotError(values, busyWithout(fresh, original));
      if (slotError) {
        showToast("error", slotError);
        setValues((prev) => ({ ...prev, start: "", end: "" }));
        return;
      }
      await updateShootBookingTime(booking.id, values);
      showToast("success", "Shoot time updated.");
      setBooking(null);
      onSaved();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Could not update the shoot time.");
      void availability.reload();
    } finally {
      setIsSaving(false);
    }
  };

  return {
    booking,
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
