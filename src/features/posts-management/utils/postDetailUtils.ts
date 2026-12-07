import { format } from "date-fns";

import type { PostLinks } from "@/features/posts-management/types/types";
import { parseUrlDateParam } from "@/shared/utils/urlDateParams";

/** "December 7, 2026 · 10:00 AM", the raw date if unparseable, or "—". */
export function formatPostSchedule(date: string | null, time: string | null): string {
  if (!date) return "—";
  const parsed = parseUrlDateParam(date);
  const dateLabel = parsed ? format(parsed, "MMMM d, yyyy") : date;
  return time?.trim() ? `${dateLabel} · ${time}` : dateLabel;
}

/** Saved link for each selected platform that has one. */
export function listPostLinks(platforms: string[], links: PostLinks): Array<{ platform: string; href: string }> {
  return platforms.flatMap((platform) => {
    const href = links[platform.toLowerCase() as keyof PostLinks]?.trim();
    return href ? [{ platform, href }] : [];
  });
}
