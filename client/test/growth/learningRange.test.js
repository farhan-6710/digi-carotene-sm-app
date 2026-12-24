import { describe, expect, test } from "vitest";

import { filterRowsByRange, formatDay, rangeNote } from "@/utils/growth/learning/learningRange";

const BASE = {
  campaign_id: "c1",
  campaign_name: "One",
  status: "Active",
  objective: null,
  spend: 100,
  impressions: 1000,
  reach: 800,
  clicks: 10,
  cpm: 0,
  frequency: 1.5,
  conversions: 2,
  conversion_value: 0,
  metric_date: "",
};
const asRows = (dates) => dates.map((date) => ({ ...BASE, metric_date: date }));

describe("filterRowsByRange", () => {
  test("counts back from the newest stored day, not today", () => {
    const result = filterRowsByRange(asRows(["2026-01-01", "2026-01-05", "2026-01-07", "2026-01-08"]), 3);
    expect(result.end).toBe("2026-01-08");
    expect(result.rows.map((item) => item.metric_date)).toEqual(["2026-01-07", "2026-01-08"]);
  });

  test("0 days keeps everything; no rows gives no end", () => {
    expect(filterRowsByRange(asRows(["2026-01-01", "2026-01-08"]), 0).rows).toHaveLength(2);
    expect(filterRowsByRange([], 7)).toEqual({ rows: [], end: null });
  });

  test("ignores future-dated rows when finding the end", () => {
    expect(filterRowsByRange(asRows(["2026-01-01", "2999-01-01"]), 7).end).toBe("2026-01-01");
  });
});

describe("formatDay / rangeNote", () => {
  test("formats with the year only when it is not this year", () => {
    expect(formatDay("2020-03-05")).toBe("5 Mar 2020");
    const thisYear = new Date().toISOString().slice(0, 4);
    expect(formatDay(`${thisYear}-03-05`)).toBe("5 Mar");
  });

  test("explains an old last day", () => {
    expect(rangeNote("2020-03-05")).toContain("5 Mar 2020, the last day with numbers");
    expect(rangeNote(null)).toBe("Up to the newest day.");
  });
});
