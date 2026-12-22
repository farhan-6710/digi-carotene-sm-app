import { format } from "date-fns";

import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

/** "December 7, 2026 · 10:00 AM", the raw date if unparseable, or "—". */
export function formatPostSchedule(date, time) {
  if (!date) return "—";
  const parsed = parseUrlDateParam(date);
  const dateLabel = parsed ? format(parsed, "MMMM d, yyyy") : date;
  return time?.trim() ? `${dateLabel} · ${time}` : dateLabel;
}

/** Saved link for each selected platform that has one. */
export function listPostLinks(platforms, links) {
  return platforms.flatMap((platform) => {
    const href = links[platform.toLowerCase()]?.trim();
    return href ? [{ platform, href }] : [];
  });
}
