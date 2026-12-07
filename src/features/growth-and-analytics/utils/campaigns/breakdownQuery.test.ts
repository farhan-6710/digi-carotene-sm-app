import { describe, expect, test } from "bun:test";

import { orderBreakdowns, resolveMetaInsightRange } from "@/features/growth-and-analytics/utils/campaigns/breakdownQuery";

describe("orderBreakdowns", () => {
  test("placement alone wins; age comes before gender", () => {
    expect(orderBreakdowns(["gender", "placement", "age"])).toEqual(["placement"]);
    expect(orderBreakdowns(["gender", "age"])).toEqual(["age", "gender"]);
    expect(orderBreakdowns([])).toEqual([]);
  });
});

describe("resolveMetaInsightRange", () => {
  test("keeps a full range and falls back to the sync window otherwise", () => {
    expect(resolveMetaInsightRange({ from: "2026-01-01", to: "2026-01-31" })).toEqual({ from: "2026-01-01", to: "2026-01-31" });
    const fallback = resolveMetaInsightRange({});
    expect(fallback.from < fallback.to).toBe(true);
  });
});
