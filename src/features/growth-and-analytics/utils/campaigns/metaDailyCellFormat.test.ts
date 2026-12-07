import { describe, expect, test } from "bun:test";

import { formatMetaDailyCell } from "@/features/growth-and-analytics/utils/campaigns/metaDailyCellFormat";

const METRICS = { spend: 0, impressions: 200, reach: 100, clicks: 3, cpm: 0, frequency: 2, conversions: 7 };

describe("formatMetaDailyCell", () => {
  test("derives CTR from clicks and impressions", () => {
    expect(formatMetaDailyCell(METRICS, "ctr", "INR")).toBe(formatMetaDailyCell({ ...METRICS }, "ctr", "USD"));
    expect(formatMetaDailyCell({ ...METRICS, impressions: 0 }, "ctr", "INR")).toBe(
      formatMetaDailyCell({ ...METRICS, clicks: 0 }, "ctr", "INR"),
    );
  });

  test("falls back to conversions for the last column", () => {
    expect(formatMetaDailyCell(METRICS, "conversions", "INR")).toBe("7");
  });
});
