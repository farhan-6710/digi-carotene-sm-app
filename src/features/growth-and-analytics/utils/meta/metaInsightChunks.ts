import { startOfDay, subDays } from "date-fns";

import {
  META_INSIGHTS_WINDOW_DAYS,
  META_SYNC_DAYS,
} from "@/features/growth-and-analytics/constants/shared/metaConfig";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import {
  getMetaInsightsUntilDate,
  getMetaSyncDateSpan,
  toMetaSyncRange,
} from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import type { MetaSyncRange } from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import { parseUrlDateParam, serializeUrlDate } from "@/shared/utils/urlDateParams";

/** Chunks a date span into Meta-safe insight ranges (max 28 days each). */
export function getMetaInsightChunksForSpan(from: string, to: string): MetaSyncRange[] {
  const fromDate = parseUrlDateParam(from);
  const toDate = parseUrlDateParam(to);
  if (!fromDate || !toDate) return [];

  const totalStart = startOfDay(fromDate);
  const chunks: MetaSyncRange[] = [];
  let chunkEnd = startOfDay(toDate);

  while (chunkEnd >= totalStart) {
    let chunkStart = subDays(chunkEnd, META_INSIGHTS_WINDOW_DAYS - 1);
    if (chunkStart < totalStart) {
      chunkStart = totalStart;
    }

    chunks.push(toMetaSyncRange(chunkStart, chunkEnd));

    if (chunkStart.getTime() <= totalStart.getTime()) {
      break;
    }

    chunkEnd = subDays(chunkStart, 1);
  }

  return chunks.reverse();
}

/** Chunks a long sync window into Meta-safe insight ranges (max 30 days each). */
export function getMetaInsightSyncChunks(): MetaSyncRange[] {
  const span = getMetaSyncDateSpan();
  return getMetaInsightChunksForSpan(span.from, span.to);
}

/** Maps UI date filters to a Meta-queryable span (capped at 90 days, excludes today). */
export function resolveGrowthMetaSpan(range: GrowthDateRange): { from: string; to: string } {
  const metaUntil = getMetaInsightsUntilDate();
  const earliest = subDays(metaUntil, META_SYNC_DAYS - 1);

  if (!range.from || !range.to) {
    return {
      from: serializeUrlDate(earliest),
      to: serializeUrlDate(metaUntil),
    };
  }

  let toDate = parseUrlDateParam(range.to) ?? metaUntil;
  let fromDate = parseUrlDateParam(range.from) ?? earliest;

  if (toDate > metaUntil) toDate = metaUntil;
  if (fromDate > toDate) fromDate = toDate;
  if (fromDate < earliest) fromDate = earliest;

  return {
    from: serializeUrlDate(fromDate),
    to: serializeUrlDate(toDate),
  };
}
