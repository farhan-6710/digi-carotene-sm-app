import { describe, expect, test } from "bun:test";

import { comparePostTimes, isValidPostTime, normalizePostTime } from "@/features/posts-management/utils/postTimeUtils";

describe("normalizePostTime", () => {
  test("uses the listed spelling, the default for blank, else the trimmed text", () => {
    expect(normalizePostTime(" 10:00 am ")).toBe("10:00 AM");
    expect(normalizePostTime("  ")).toBe("10:00 AM");
    expect(normalizePostTime(" 25:99 ")).toBe("25:99");
  });
});

describe("isValidPostTime", () => {
  test("accepts listed times in any case and rejects others", () => {
    expect(isValidPostTime("10:00 am")).toBe(true);
    expect(isValidPostTime("10:07 AM")).toBe(false);
  });
});

describe("comparePostTimes", () => {
  test("orders listed times by the day's sequence", () => {
    expect(comparePostTimes("9:00 AM", "10:00 AM")).toBeLessThan(0);
    expect(comparePostTimes("10:00 AM", "10:00 am")).toBe(0);
  });
});
