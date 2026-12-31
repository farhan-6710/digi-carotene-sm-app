import { describe, expect, test } from "vitest";

import { readBestWindow, toStoredWindow } from "../lib/results/bestWindows";

describe("reading a stored best period", () => {
  test("turns a range whose end is not included into a first and a last day", () => {
    expect(readBestWindow("[2026-10-12,2026-10-19)")).toEqual({ start: "2026-10-12", end: "2026-10-18" });
  });

  test("crosses month ends", () => {
    expect(readBestWindow("[2026-02-20,2026-03-01)")).toEqual({ start: "2026-02-20", end: "2026-02-28" });
  });

  test("gives null for text that is not a range or has an open bound", () => {
    expect(readBestWindow("not a range")).toBeNull();
    expect(readBestWindow("[,2026-10-19)")).toBeNull();
  });
});

describe("storing a best period", () => {
  test("adds a day to the end, and reading it back gives the same period", () => {
    const window = { start: "2026-10-12", end: "2026-10-18" };
    expect(toStoredWindow(window)).toBe("[2026-10-12,2026-10-19)");
    expect(readBestWindow(toStoredWindow(window))).toEqual(window);
  });
});
