import { describe, expect, test } from "vitest";

import { isPostedLate } from "@/utils/posts/postDelayUtils";

describe("isPostedLate", () => {
  test("a post is late when it went out after the planned time", () => {
    expect(isPostedLate("2026-12-07", "10:00 AM", "2026-12-07", "1:00 PM")).toBe(true);
  });

  test("a post is not late when it was early or is not out yet", () => {
    expect(isPostedLate("2026-12-07", "10:00 AM", "2026-12-07", "9:00 AM")).toBe(false);
    expect(isPostedLate("2026-12-07", "10:00 AM", null, null)).toBe(false);
  });
});
