import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ComboBox } from "@/components/shared/ComboBox";
import { FormSheet } from "@/components/shared/FormSheet";
import { ShootNotesField } from "@/components/shoot-bookings/ShootNotesField";
import { ShootSlotPicker } from "@/components/shoot-bookings/ShootSlotPicker";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createShootBooking } from "@/services/shoot-bookings/shootBookingsService";
import { showToast } from "@/utils/shared/showToast";
import { withShootField } from "@/utils/shoot-bookings/shootSlotUtils";

const EMPTY_FORM = { date: "", start: "", end: "", planId: "", notes: "" };

// Books a shoot for the signed-in client. plans: their production plans, to link the shoot to
export function BookShootFormSheet({ plans, onClose }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const changeField = (field, value) => setForm((current) => withShootField(current, field, value));

  // Book the shoot. The server checks that the time is still free
  const bookMutation = useMutation({
    mutationFn: () =>
      createShootBooking({
        shoot_date: form.date,
        start_time: form.start,
        end_time: form.end,
        production_plan_id: form.planId || null,
        notes: form.notes,
      }),
    onSuccess: () => {
      showToast("success", "Shoot booked.");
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
    <FormSheet
      title="Book a shoot"
      description="Pick a date, then a start and an end time. Taken times are hidden."
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(EMPTY_FORM)}
      isSaving={isSaving}
      canSave={Boolean(form.date && form.start && form.end)}
      saveLabel="Book shoot"
      onSave={() => bookMutation.mutate()}
      onClose={onClose}
    >
      <ShootSlotPicker form={form} onFieldChange={changeField} disabled={isSaving} />
      {plans.length > 0 ? (
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-muted-foreground">Production plan</span>
          <ComboBox
            value={form.planId}
            onChange={(planId) => changeField("planId", planId)}
            options={plans.map((plan) => ({ value: plan.id, label: plan.plan_name }))}
            placeholder="Link this shoot to a plan"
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
    </FormSheet>
  );
}
