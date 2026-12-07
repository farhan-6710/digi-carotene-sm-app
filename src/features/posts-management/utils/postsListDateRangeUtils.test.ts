import { describe, expect, test } from "bun:test";

import { checkPickedRange, formatListRangeLabel } from "@/features/posts-management/utils/postsListDateRangeUtils";

const dec1 = new Date(2026, 11, 1);
const dec7 = new Date(2026, 11, 7);

describe("checkPickedRange", () => {
  test("defaults the end to the start", () => {
    expect(checkPickedRange({ from: dec1 })).toEqual({ ok: true, value: { from: dec1, to: dec1 } });
  });

  test("rejects a missing start or an end before the start", () => {
    expect(checkPickedRange(undefined)).toEqual({ ok: false, error: "Select a start date." });
    expect(checkPickedRange({ from: dec7, to: dec1 }).ok).toBe(false);
  });
});

describe("formatListRangeLabel", () => {
  test("shows one date for a single day and both dates for a range", () => {
    expect(formatListRangeLabel({ from: dec1, to: dec1 })).toBe("Dec 1, 2026");
    expect(formatListRangeLabel({ from: dec1, to: dec7 })).toBe("Dec 1, 2026 – Dec 7, 2026");
    expect(formatListRangeLabel(undefined)).toBe("Date range");
  });
});
