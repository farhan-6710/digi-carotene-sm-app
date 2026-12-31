import { afterEach, beforeEach, expect, test, vi } from "vitest";

let getEntranceDelay;

// The times are kept in the file, so each test loads it fresh
beforeEach(async () => {
  vi.resetModules();
  vi.spyOn(performance, "now").mockReturnValue(1000);
  ({ getEntranceDelay } = await import("@/lib/entranceTimes"));
});
afterEach(() => vi.restoreAllMocks());

test("the first part comes in at once, and parts of the same kind follow each other", () => {
  expect([1, 2, 3].map(() => getEntranceDelay("sidebar"))).toEqual([0, 0.035, 0.07]);
});

test("the first card waits longer after the title, and so does a card in another box", () => {
  expect(getEntranceDelay("heading", "top")).toBe(0);
  expect(getEntranceDelay("card", "left")).toBe(0.085);
  expect(getEntranceDelay("card", "left")).toBe(0.155);
  expect(getEntranceDelay("card", "right")).toBe(0.24);
});

test("the sidebar and the page do not wait for each other", () => {
  getEntranceDelay("sidebar");
  expect(getEntranceDelay("heading")).toBe(0);
});

test("nothing waits longer than 0.7 seconds, and nothing waits for a part of long ago", () => {
  const delays = Array.from({ length: 20 }, () => getEntranceDelay("card", "list"));
  expect(delays.at(-1)).toBe(0.7);
  performance.now.mockReturnValue(9000);
  expect(getEntranceDelay("card", "list")).toBe(0);
});
