import {
  extractResultActionTypes,
  parseConversions,
  parseConversionsForTypes,
  parseInsightConversions,
} from "@/features/growth-and-analytics/utils/meta/metaConversions";
import {
  getMetaInsightChunksForSpan,
  resolveGrowthMetaSpan,
} from "@/features/growth-and-analytics/utils/meta/metaInsightChunks";

import { describe, expect, test } from "bun:test";

import {
  hasAdDeliveryMetrics,
  mapCampaignStatus,
  mapIgMediaType,
  parseMetricDecimal,
  parseMetricInt,
  parseSpend,
} from "@/features/growth-and-analytics/utils/meta/metaSyncMappers";
import {
  getFollowerInsightRange,
  getMetaFollowerCountSyncRange,
  getMetaSyncRange,
} from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import { serializeUrlDate } from "@/shared/utils/urlDateParams";

const yesterday = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return serializeUrlDate(date);
};

describe("Meta sync ranges", () => {
  test("the sync range spans 90 days and ends yesterday", () => {
    const range = getMetaSyncRange();
    expect(range.to).toBe(yesterday());
    const days = (Date.parse(range.to) - Date.parse(range.from)) / 86_400_000 + 1;
    expect(days).toBe(90);
    expect(Number(range.untilUnix)).toBeGreaterThan(Number(range.sinceUnix));
  });

  test("follower range spans 30 days and ends yesterday", () => {
    const range = getMetaFollowerCountSyncRange();
    expect(range.to).toBe(yesterday());
    expect((Date.parse(range.to) - Date.parse(range.from)) / 86_400_000 + 1).toBe(30);
  });

  test("chunks a span into 28-day windows, oldest first", () => {
    const chunks = getMetaInsightChunksForSpan("2026-01-01", "2026-03-01");
    expect(chunks.map((chunk) => [chunk.from, chunk.to])).toEqual([
      ["2026-01-01", "2026-01-04"],
      ["2026-01-05", "2026-02-01"],
      ["2026-02-02", "2026-03-01"],
    ]);
    expect(getMetaInsightChunksForSpan("bad", "2026-03-01")).toEqual([]);
  });

  test("resolveGrowthMetaSpan clamps to the last 90 days and to yesterday", () => {
    const all = resolveGrowthMetaSpan({});
    expect(all.to).toBe(yesterday());
    const clamped = resolveGrowthMetaSpan({ from: "2000-01-01", to: "2999-01-01" });
    expect(clamped).toEqual(all);
  });

  test("follower intersection is null when the span is older than the window", () => {
    expect(getFollowerInsightRange({ from: "2000-01-01", to: "2000-01-31" })).toBeNull();
    const recent = getFollowerInsightRange({ from: "2000-01-01", to: "2999-01-01" });
    expect(recent?.to).toBe(yesterday());
  });
});

describe("Meta value parsing", () => {
  test("statuses, media types and numbers", () => {
    expect(mapCampaignStatus("ACTIVE")).toBe("Active");
    expect(mapCampaignStatus("PAUSED")).toBe("Paused");
    expect(mapCampaignStatus(undefined)).toBe("Completed");
    expect(mapIgMediaType("VIDEO")).toBe("Reel");
    expect(mapIgMediaType("CAROUSEL_ALBUM")).toBe("Carousel");
    expect(parseMetricInt("2.6")).toBe(3);
    expect(parseMetricDecimal("1.234")).toBe(1.23);
    expect(parseSpend("12.5")).toBe(13);
  });

  test("delivery needs spend, impressions or clicks", () => {
    expect(hasAdDeliveryMetrics({})).toBe(false);
    expect(hasAdDeliveryMetrics({ clicks: "1" })).toBe(true);
  });
});

describe("Meta conversions", () => {
  test("counts each action group once, preferring the first type present", () => {
    const actions = [
      { action_type: "lead", value: "3" },
      { action_type: "onsite_conversion.lead_grouped", value: "4" },
      { action_type: "purchase", value: "1" },
      { action_type: "link_click", value: "50" },
    ];
    expect(parseConversions(actions)).toBe(5);
    expect(parseConversions(undefined)).toBe(0);
  });

  test("results win over actions, including nested values", () => {
    expect(parseInsightConversions({ results: [{ values: [{ value: "7" }] }], actions: [{ action_type: "lead", value: "1" }] })).toBe(7);
    expect(parseInsightConversions({ results: [], actions: [{ action_type: "lead", value: "2" }] })).toBe(2);
  });

  test("result action types come from action_type or the indicator", () => {
    const types = extractResultActionTypes([
      { results: [{ indicator: "actions:onsite_conversion.messaging_first_reply" }, { action_type: "lead" }] },
    ]);
    expect([...types]).toEqual(["onsite_conversion.messaging_first_reply", "lead"]);
    expect(parseConversionsForTypes([{ action_type: "lead", value: "2" }, { action_type: "x", value: "9" }], types)).toBe(2);
    expect(parseConversionsForTypes([{ action_type: "lead", value: "2" }], new Set())).toBe(0);
  });
});
