import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ShootNotesField } from "@/components/shoot-bookings/ShootNotesField";
import { ShootSlotPicker } from "@/components/shoot-bookings/ShootSlotPicker";
import { ComboBox } from "@/components/shared/ComboBox";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createShootBooking } from "@/services/shoot-bookings/shootBookingsService";
import { showToast } from "@/utils/shared/showToast";
import { formatClock, formatDuration } from "@/utils/shoot-bookings/shootClockUtils";
import { withShootField } from "@/utils/shoot-bookings/shootSlotUtils";

// The fields and buttons inside BookShootDialog. plans: the client's production plans to link the shoot to
export function BookShootForm({ plans, onClose }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ date: "", start: "", end: "", planId: "", notes: "" });
  const changeField = (field, value) => setForm((current) => withShootField(current, field, value));
  const hasTime = Boolean(form.date && form.start && form.end);

  // Book the shoot. The server checks that the time is still free
  const bookMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () =>
      createShootBooking({
        shoot_date: form.date,
        start_time: form.start,
        end_time: form.end,
        production_plan_id: form.planId || null,
        notes: form.notes,
      }),
    onSuccess: () => {
      showToast("success", "Shoot slot booked.");
      onClose();
    },
    onError: (error) => {
      showToast("error", error.message);
      // 409: the time is taken, so another one must be picked
      if (error.status === 409) setForm((current) => ({ ...current, start: "", end: "" }));
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SHOOT_BOOKINGS }),
  });
  const isSaving = bookMutation.isPending;

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>Book a shoot slot</DialogTitle>
        <DialogDescription>
          Pick a date, then choose when the shoot starts and ends. Taken times are hidden.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
        <ShootSlotPicker form={form} onFieldChange={changeField} disabled={isSaving} />
        {plans.length > 0 ? (
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-muted-foreground">Production plan (optional)</span>
            <ComboBox
              value={form.planId}
              onChange={(planId) => changeField("planId", planId)}
              options={plans.map((plan) => ({ value: plan.id, label: plan.plan_name }))}
              placeholder="Link this shoot to a plan..."
              listTitle="Production plans"
              emptyMessage="No production plans yet."
              disabled={isSaving}
            />
          </div>
        ) : null}
        <ShootNotesField
          label="Notes for the team"
          value={form.notes}
          onChange={(notes) => changeField("notes", notes)}
          disabled={isSaving}
        />
      </div>

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4 sm:items-center">
        {hasTime ? (
          <p className="mr-auto text-xs text-muted-foreground">
            {formatClock(form.start)} – {formatClock(form.end)} · {formatDuration(form.start, form.end)}
          </p>
        ) : null}
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={() => bookMutation.mutate()} disabled={!hasTime || isSaving}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Booking..." : "Confirm slot"}
        </Button>
      </DialogFooter>
    </>
  );
}
