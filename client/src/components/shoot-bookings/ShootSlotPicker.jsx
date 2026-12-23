import { useQuery } from "@tanstack/react-query";

import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { ShootTimeGrid } from "@/components/shoot-bookings/ShootTimeGrid";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Calendar } from "@/components/ui/calendar";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchShootBusySlots } from "@/services/shoot-bookings/shootBookingsService";
import { formatShootDay } from "@/utils/production-plans/shootDay";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";
import {
  busyWithout,
  getBookableRange,
  getEndOptions,
  getStartOptions,
  isDateBookable,
} from "@/utils/shoot-bookings/shootSlotUtils";

// Picks the date of a shoot, then its start and end time. Days and times that are taken can't be picked.
// ownSlot: the time of the shoot that is being changed, which is free for that shoot
export function ShootSlotPicker({ form, onFieldChange, ownSlot, disabled }) {
  const { first, last } = getBookableRange();

  // Fetch the times that are taken
  const busySlots = useQuery({ queryKey: QUERY_KEYS.SHOOT_BUSY_SLOTS, queryFn: fetchShootBusySlots });
  if (busySlots.isLoadingError) {
    return <ErrorBanner message={busySlots.error.message} onRetry={() => void busySlots.refetch()} />;
  }
  const isLoading = busySlots.isPending;
  const busy = ownSlot ? busyWithout(busySlots.data ?? [], ownSlot) : (busySlots.data ?? []);

  return (
    <>
      <div className="flex justify-center rounded-xl border border-border/60">
        <Calendar
          mode="single"
          selected={parseUrlDateParam(form.date)}
          onSelect={(date) => date && onFieldChange("date", serializeUrlDate(date))}
          startMonth={parseUrlDateParam(first)}
          endMonth={parseUrlDateParam(last)}
          disabled={(date) => disabled || isLoading || !isDateBookable(serializeUrlDate(date), busy)}
        />
      </div>

      {isLoading ? <p className="text-center text-xs text-muted-foreground">Loading open times…</p> : null}

      {!isLoading && !form.date ? (
        <p className="text-center text-xs text-muted-foreground">Select a highlighted date to see open times.</p>
      ) : null}

      {!isLoading && form.date ? (
        <TabFadeIn tab={form.date} className="space-y-4">
          <p className="text-sm font-semibold text-foreground">{formatShootDay(form.date)}</p>
          <ShootTimeGrid
            label="Start time *"
            times={getStartOptions(form.date, busy)}
            selected={form.start}
            onSelect={(time) => onFieldChange("start", time)}
            emptyMessage="No open start times on this date. Pick another date."
            disabled={disabled}
          />
          {form.start ? (
            <ShootTimeGrid
              label="End time *"
              times={getEndOptions(form.date, form.start, busy)}
              selected={form.end}
              onSelect={(time) => onFieldChange("end", time)}
              emptyMessage="No end time fits before the next booking."
              disabled={disabled}
            />
          ) : null}
        </TabFadeIn>
      ) : null}
    </>
  );
}
