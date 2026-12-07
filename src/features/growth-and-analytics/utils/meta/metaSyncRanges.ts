import { startOfDay, subDays } from "date-fns";

import {
  META_FOLLOWER_COUNT_DAYS,
  META_SYNC_DAYS,
} from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { parseUrlDateParam, serializeUrlDate } from "@/shared/utils/urlDateParams";

export type MetaSyncRange = {
  from: string;
  to: string;
  sinceUnix: string;
  untilUnix: string;
};

/** Meta daily insights exclude the current calendar day. */
export function getMetaInsightsUntilDate(): Date {
  return startOfDay(subDays(new Date(), 1));
}

export function toMetaSyncRange(fromDate: Date, toDate: Date): MetaSyncRange {
  const from = startOfDay(fromDate);
  const to = startOfDay(toDate);

  return {
    from: serializeUrlDate(from),
    to: serializeUrlDate(to),
    sinceUnix: String(Math.floor(from.getTime() / 1000)),
    untilUnix: String(Math.floor(to.getTime() / 1000)),
  };
}

export function getMetaSyncDateSpan(): { from: string; to: string } {
  const toDate = getMetaInsightsUntilDate();
  const fromDate = subDays(toDate, META_SYNC_DAYS - 1);

  return {
    from: serializeUrlDate(fromDate),
    to: serializeUrlDate(toDate),
  };
}

/** Window for Instagram follower_count (max 30 days, excluding today). */
export function getMetaFollowerCountSyncRange(): MetaSyncRange {
  const toDate = getMetaInsightsUntilDate();
  const fromDate = subDays(toDate, META_FOLLOWER_COUNT_DAYS - 1);

  return toMetaSyncRange(fromDate, toDate);
}

/** Intersection of a span with Instagram's follower_count window (last 30 days). */
export function getFollowerInsightRange(
  span: { from: string; to: string },
): MetaSyncRange | null {
  const followerWindow = getMetaFollowerCountSyncRange();
  const from = span.from > followerWindow.from ? span.from : followerWindow.from;
  const to = span.to < followerWindow.to ? span.to : followerWindow.to;
  if (from > to) return null;

  const fromDate = parseUrlDateParam(from);
  const toDate = parseUrlDateParam(to);
  if (!fromDate || !toDate) return null;

  return toMetaSyncRange(fromDate, toDate);
}

export function getMetaSyncRange(): MetaSyncRange {
  const span = getMetaSyncDateSpan();
  const toDate = getMetaInsightsUntilDate();
  const fromDate = subDays(toDate, META_SYNC_DAYS - 1);

  return {
    ...span,
    sinceUnix: String(Math.floor(startOfDay(fromDate).getTime() / 1000)),
    untilUnix: String(Math.floor(toDate.getTime() / 1000)),
  };
}
