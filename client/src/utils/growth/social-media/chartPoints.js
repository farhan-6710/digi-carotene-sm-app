import { addDays, differenceInCalendarDays, startOfWeek } from "date-fns";

import { MAX_CHART_DAYS } from "@/constants/growth/social-media/socialMedia";
import { dayLabel } from "@/utils/growth/shared/formatters";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";

const toMonday = (day) => serializeUrlDate(startOfWeek(parseUrlDateParam(day), { weekStartsOn: 1 }));

// One number per day, or per week in a long period: { isWeekly, points: { label, value } }.
// rows: { date, [name]: number }, several for one day are added up. A day without a row is 0 for posts, because nothing
// was posted. For followers it is unknown, so it stays empty. lastDay: the last day with numbers
export function buildChartPoints(rows, name, { from, to }, lastDay) {
  const known = rows.filter((row) => row[name] !== undefined);
  if (known.length === 0) return { isWeekly: false, points: [] };

  const dates = known.map((row) => row.date).sort();
  const first = from ?? dates[0];
  const last = to && to < lastDay ? to : lastDay;
  if (last < first) return { isWeekly: false, points: [] };

  const dayCount = differenceInCalendarDays(parseUrlDateParam(last), parseUrlDateParam(first)) + 1;
  const isWeekly = dayCount > MAX_CHART_DAYS;
  const toStart = isWeekly ? toMonday : (day) => day;

  const totals = new Map();
  for (const row of known) {
    const start = toStart(row.date);
    totals.set(start, (totals.get(start) ?? 0) + row[name]);
  }

  const empty = name === "newFollowers" ? null : 0;
  const days = Array.from({ length: dayCount }, (_, index) =>
    serializeUrlDate(addDays(parseUrlDateParam(first), index)),
  );
  const points = [...new Set(days.map(toStart))].map((start) => ({
    label: dayLabel(start),
    value: totals.get(start) ?? empty,
  }));
  return { isWeekly, points };
}
