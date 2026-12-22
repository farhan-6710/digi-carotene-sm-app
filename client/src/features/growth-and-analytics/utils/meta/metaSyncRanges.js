import { startOfDay, subDays } from "date-fns";

import {
  META_FOLLOWER_COUNT_DAYS,
  META_SYNC_DAYS,
} from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { serializeUrlDate } from "@/shared/utils/urlDateParams";

/** Meta daily insights exclude the current calendar day. */
export function getMetaInsightsUntilDate() {
  return startOfDay(subDays(new Date(), 1));
}

export function toMetaSyncRange(fromDate, toDate) {
  const from = startOfDay(fromDate);
  const to = startOfDay(toDate);

  return {
    from: serializeUrlDate(from),
    to: serializeUrlDate(to),
    sinceUnix: String(Math.floor(from.getTime() / 1000)),
    untilUnix: String(Math.floor(to.getTime() / 1000)),
  };
}

function getMetaSyncDateSpan() {
  const toDate = getMetaInsightsUntilDate();
  const fromDate = subDays(toDate, META_SYNC_DAYS - 1);

  return {
    from: serializeUrlDate(fromDate),
    to: serializeUrlDate(toDate),
  };
}

/** Window for Instagram follower_count (max 30 days, excluding today). */
export function getMetaFollowerCountSyncRange() {
  const toDate = getMetaInsightsUntilDate();
  const fromDate = subDays(toDate, META_FOLLOWER_COUNT_DAYS - 1);

  return toMetaSyncRange(fromDate, toDate);
}

export function getMetaSyncRange() {
  const span = getMetaSyncDateSpan();
  const toDate = getMetaInsightsUntilDate();
  const fromDate = subDays(toDate, META_SYNC_DAYS - 1);

  return {
    ...span,
    sinceUnix: String(Math.floor(startOfDay(fromDate).getTime() / 1000)),
    untilUnix: String(Math.floor(toDate.getTime() / 1000)),
  };
}
