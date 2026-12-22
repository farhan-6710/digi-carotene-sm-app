import { addDays, subDays, startOfDay } from "date-fns";

import { INSTAGRAM_BACKFILL_DAYS } from "@/features/growth-and-analytics/constants/shared/metaConfig";

function getOrganicAccBackfillWindow() {
  const todayStart = startOfDay(new Date());
  return {
    // 90 calendar days ending today (inclusive) for posts.
    from: startOfDay(subDays(todayStart, INSTAGRAM_BACKFILL_DAYS - 1)),
    toExclusive: startOfDay(addDays(todayStart, 1)),
  };
}

export function isWithinOrganicAccBackfillWindow(timestamp) {
  if (!timestamp) return false;
  const postedAt = new Date(timestamp);
  const { from, toExclusive } = getOrganicAccBackfillWindow();
  return postedAt >= from && postedAt < toExclusive;
}
