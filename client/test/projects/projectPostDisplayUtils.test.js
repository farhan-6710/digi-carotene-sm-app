import { expect, it } from "vitest";

import { formatPostDateTime } from "@/utils/projects/projectPostDisplayUtils";

it("keeps the time and AM or PM of a post on one line", () => {
  expect(formatPostDateTime("2026-12-07", "10:00 AM")).toBe("Dec 7, 2026 · 10:00\u00a0AM");
  expect(formatPostDateTime("2026-12-07", null)).toBe("Dec 7, 2026");
  expect(formatPostDateTime(null, "10:00 AM")).toBe("—");
});
