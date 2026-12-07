import { describe, expect, test } from "bun:test";

import {
  assertBackfillNotAborted,
  isAbortError,
  percentFromProgress,
} from "@/features/growth-and-analytics/utils/shared/backfillProgress";

describe("percentFromProgress", () => {
  test("rounds, caps at 100 and treats an empty total as 0", () => {
    expect(percentFromProgress({ completed: 1, total: 3, label: "" })).toBe(33);
    expect(percentFromProgress({ completed: 5, total: 4, label: "" })).toBe(100);
    expect(percentFromProgress({ completed: 1, total: 0, label: "" })).toBe(0);
  });
});

describe("abort helpers", () => {
  test("an aborted signal throws an AbortError that isAbortError recognises", () => {
    const controller = new AbortController();
    controller.abort();
    let caught: unknown = null;
    try {
      assertBackfillNotAborted(controller.signal);
    } catch (error) {
      caught = error;
    }
    expect(isAbortError(caught)).toBe(true);
    expect(isAbortError(new Error("x"))).toBe(false);
    expect(() => assertBackfillNotAborted(undefined)).not.toThrow();
  });
});
