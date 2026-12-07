import { describe, expect, test } from "bun:test";

import { calculateDelay } from "@/features/posts-management/utils/postDelayUtils";

describe("calculateDelay", () => {
  test("measures hours late when posted after the schedule", () => {
    expect(calculateDelay("2026-12-07", "10:00 AM", "2026-12-07", "1:00 PM")).toEqual({ isDelayed: true, hours: 3 });
  });

  test("is not delayed when on time, early, or not posted", () => {
    expect(calculateDelay("2026-12-07", "10:00 AM", "2026-12-07", "9:00 AM").isDelayed).toBe(false);
    expect(calculateDelay("2026-12-07", "10:00 AM", null, null)).toEqual({ isDelayed: false, hours: 0 });
  });
});
