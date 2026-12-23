import { format, parseISO } from "date-fns";

// The day and time of a post, such as "Dec 7, 2026 · 10:00 AM". Without a day: "—"
export function formatPostDateTime(date, time) {
  if (!date) {
    return "—";
  }

  const dateLabel = format(parseISO(date), "MMM d, yyyy");
  if (!time?.trim()) {
    return dateLabel;
  }

  return `${dateLabel} · ${time}`;
}
