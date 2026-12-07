import { describe, expect, test } from "bun:test";

import { formatPostSchedule, listPostLinks } from "@/features/posts-management/utils/postDetailUtils";

describe("formatPostSchedule", () => {
  test("formats the date and adds the time", () => {
    expect(formatPostSchedule("2026-12-07", "10:00 AM")).toBe("December 7, 2026 · 10:00 AM");
  });

  test("shows a dash without a date and the date alone without a time", () => {
    expect(formatPostSchedule(null, "10:00 AM")).toBe("—");
    expect(formatPostSchedule("2026-12-07", " ")).toBe("December 7, 2026");
  });
});

describe("listPostLinks", () => {
  test("keeps platforms with a saved link, matching names case-insensitively", () => {
    expect(listPostLinks(["Instagram", "Facebook"], { instagram: " https://ig/p " })).toEqual([
      { platform: "Instagram", href: "https://ig/p" },
    ]);
  });
});
