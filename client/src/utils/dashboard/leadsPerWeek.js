import { differenceInCalendarWeeks, format, startOfWeek, subWeeks } from "date-fns";

import { NEW_LEADS_WEEKS } from "@/constants/dashboard/dashboard";

const MONDAY_FIRST = { weekStartsOn: 1 };

// The columns of "New leads": how many were added in each of the last four weeks, from Monday to Sunday. They end with the
// period, or today when it still runs. leads: every lead. range: from usePeriod
export function getLeadsPerWeek(leads, range, now) {
  const end = range && range.to < now ? range.to : now;
  const addedDays = leads.map((lead) => new Date(lead.created_at)).filter((added) => added <= end);
  const weeksAgo = Array.from({ length: NEW_LEADS_WEEKS }, (_, index) => NEW_LEADS_WEEKS - 1 - index);

  return weeksAgo.map((weeks) => {
    const monday = startOfWeek(subWeeks(end, weeks), MONDAY_FIRST);
    const isThisWeek = differenceInCalendarWeeks(now, monday, MONDAY_FIRST) === 0;
    return {
      label: isThisWeek ? "This week" : format(monday, "MMM d"),
      value: addedDays.filter((added) => differenceInCalendarWeeks(end, added, MONDAY_FIRST) === weeks).length,
    };
  });
}
