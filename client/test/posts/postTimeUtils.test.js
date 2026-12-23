import { describe, expect, test } from "vitest";

import { comparePostTimes, isValidPostTime, normalizePostTime } from "@/utils/posts/postTimeUtils";

describe("normalizePostTime", () => {
  test("uses the listed spelling, the default for blank, else the trimmed text", () => {
    expect(normalizePostTime(" 10:00 am ")).toBe("10:00 AM");
    expect(normalizePostTime("  ")).toBe("10:00 AM");
    expect(normalizePostTime(" 25:99 ")).toBe("25:99");
  });
});

describe("isValidPostTime", () => {
  test("accepts every real time, also one that is not in the list", () => {
    expect(isValidPostTime("10:00 am")).toBe(true);
    expect(isValidPostTime("6:07 PM")).toBe(true);
    expect(isValidPostTime("25:99")).toBe(false);
  });
});

describe("comparePostTimes", () => {
  test("orders listed times by the day's sequence", () => {
    expect(comparePostTimes("9:00 AM", "10:00 AM")).toBeLessThan(0);
    expect(comparePostTimes("10:00 AM", "10:00 am")).toBe(0);
  });
});
