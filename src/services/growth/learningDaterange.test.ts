import { describe, expect, test } from "bun:test";

import { parseWindow, toPgDaterange } from "@/services/growth/learningDaterange";

describe("parseWindow", () => {
  test("turns an end-exclusive daterange into an inclusive window", () => {
    expect(parseWindow("[2026-10-12,2026-10-19)")).toEqual({ start: "2026-10-12", end: "2026-10-18" });
  });

  test("crosses month ends", () => {
    expect(parseWindow("[2026-02-20,2026-03-01)")).toEqual({ start: "2026-02-20", end: "2026-02-28" });
  });

  test("returns null for text that is not a range or has an open bound", () => {
    expect(parseWindow("not a range")).toBeNull();
    expect(parseWindow("[,2026-10-19)")).toBeNull();
  });
});

describe("toPgDaterange", () => {
  test("adds a day to the end and round-trips with parseWindow", () => {
    const window = { start: "2026-10-12", end: "2026-10-18" };
    expect(toPgDaterange(window)).toBe("[2026-10-12,2026-10-19)");
    expect(parseWindow(toPgDaterange(window))).toEqual(window);
  });
});
