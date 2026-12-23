import { MAX_SINGLE_ROWS } from "@/constants/dashboard/dashboard";
import { dayText } from "@/utils/dashboard/dayText";

// The first two names "and 5 more". A name that comes twice counts once
export function namesText(names) {
  const unique = [...new Set(names.filter(Boolean))];
  const more = unique.length > 2 ? ` and ${unique.length - 2} more` : "";
  return unique.slice(0, 2).join(", ") + more;
}

// "Oldest from Jul 1", from the earliest day of the rows
export function oldestText(rows, now, words = "Oldest from") {
  const days = rows.map((row) => row.day).filter(Boolean).sort();
  return days.length ? `${words} ${dayText(days[0], now)}` : "";
}

// Up to three things of one kind stay rows of their own. More become one row, with a button to the page that lists them.
// Each row has a `name` and a `day`. group: { id, kind, title, to, action, sinceWords, isLate }
export function groupRows(rows, { sinceWords, ...group }, now) {
  if (rows.length <= MAX_SINGLE_ROWS) return rows;
  return [
    {
      ...group,
      title: `${rows.length} ${group.title}`,
      count: rows.length,
      detail: namesText(rows.map((row) => row.name)),
      since: oldestText(rows, now, sinceWords),
    },
  ];
}
