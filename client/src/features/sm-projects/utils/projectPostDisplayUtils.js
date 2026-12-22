import { format, parseISO } from "date-fns";

function formatPostDateTime(date, time) {
  if (!date) {
    return "—";
  }

  const dateLabel = format(parseISO(date), "MMM d, yyyy");
  if (!time?.trim()) {
    return dateLabel;
  }

  return `${dateLabel} · ${time}`;
}

export function formatToBePostedOnLabel(toBePostedDate, toBePostedTime) {
  return formatPostDateTime(toBePostedDate, toBePostedTime);
}

export function formatPostedOnLabel(postedDate, postedTime) {
  return formatPostDateTime(postedDate, postedTime);
}
