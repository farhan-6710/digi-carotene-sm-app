import { ShootTimeGrid } from "@/features/shoot-bookings/components/ShootTimeGrid";
import type { ShootSlotPickerProps } from "@/features/shoot-bookings/types/components";
import { formatShootDate } from "@/features/shoot-bookings/utils/shootClockUtils";
import { isDateBookable } from "@/features/shoot-bookings/utils/shootSlotChecks";
import { getBookableRange } from "@/features/shoot-bookings/utils/shootSlotUtils";
import { Calendar } from "@/shared/ui/calendar";
import { parseUrlDateParam, serializeUrlDate } from "@/shared/utils/urlDateParams";

/** Date (highlighted = has open time) then start and end time. Shared by client and team dialogs. */
export function ShootSlotPicker({
  values,
  onFieldChange,
  startOptions,
  endOptions,
  busy,
  isLoadingSlots,
  slotsError,
  disabled,
}: ShootSlotPickerProps) {
  const { first, last } = getBookableRange();

  return (
    <>
      <div className="flex justify-center rounded-xl border border-border/60">
        <Calendar
          mode="single"
          selected={parseUrlDateParam(values.date)}
          onSelect={(date) => date && onFieldChange("date", serializeUrlDate(date))}
          startMonth={parseUrlDateParam(first)}
          endMonth={parseUrlDateParam(last)}
          disabled={(date) => disabled || !isDateBookable(serializeUrlDate(date), busy)}
        />
      </div>

      {slotsError ? (
        <p className="text-xs text-destructive">Slots could not load: {slotsError}</p>
      ) : null}

      {values.date ? (
        <div className="space-y-4">
          <p className="text-sm font-semibold text-foreground">
            {formatShootDate(values.date)}
            {isLoadingSlots ? (
              <span className="ml-2 text-xs font-normal text-muted-foreground">Loading…</span>
            ) : null}
          </p>
          <ShootTimeGrid
            label="Start time *"
            times={startOptions}
            selected={values.start}
            onSelect={(time) => onFieldChange("start", time)}
            emptyMessage="No open start times on this date. Pick another date."
            disabled={disabled}
          />
          {values.start ? (
            <ShootTimeGrid
              label="End time *"
              times={endOptions}
              selected={values.end}
              onSelect={(time) => onFieldChange("end", time)}
              emptyMessage="No end time fits before the next booking."
              disabled={disabled}
            />
          ) : null}
        </div>
      ) : (
        <p className="text-center text-xs text-muted-foreground">
          Select a highlighted date to see open times.
        </p>
      )}
    </>
  );
}
