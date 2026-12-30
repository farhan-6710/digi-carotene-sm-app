import { formatDate } from "@/utils/shared/formatDate";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

// The day and time of a post, such as "Dec 7, 2026 · 10:00 AM". Without a day: "—"
export function formatPostDateTime(date, time) {
  if (!date) {
    return "—";
  }

  const dateLabel = formatDate(date);
  if (!time?.trim()) {
    return dateLabel;
  }

  return `${dateLabel} · ${keepTimeTogether(time)}`;
}
