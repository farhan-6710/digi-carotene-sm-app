import { format, startOfDay, subDays } from "date-fns";

import { TREND_DAYS } from "@/constants/dashboard/dashboard";
import { formatShortDays } from "@/utils/dashboard/numbersPeriod";
import { toIsoDay } from "@/utils/shared/isoDay";

// The line of "New leads": how many were added on each of the 30 days until the end of the period, or until today when it
// still runs. So the line also says something on the first day of a month. leads: every lead. range: from usePeriod
export function getLeadsPerDay(leads, range, now) {
  const to = range && range.to < now ? range.to : now;
  const from = startOfDay(subDays(to, TREND_DAYS - 1));
  const addedDays = leads.map((lead) => toIsoDay(new Date(lead.created_at)));

  const points = Array.from({ length: TREND_DAYS }, (_, index) => subDays(to, TREND_DAYS - 1 - index)).map((day) => ({
    label: format(day, "MMM d"),
    value: addedDays.filter((added) => added === toIsoDay(day)).length,
  }));
  const total = points.reduce((sum, { value }) => sum + value, 0);
  return { caption: `${total} in ${TREND_DAYS} days, ${formatShortDays({ from, to })}`, points };
}
