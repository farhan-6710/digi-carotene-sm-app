import { describe, expect, test } from "bun:test";

import { applyMetricDateRange } from "@/services/growth/applyMetricDateRange";

type Call = { op: "gte" | "lte"; column: string; value: string };

function fakeBuilder() {
  const calls: Call[] = [];
  const builder = {
    calls,
    gte(column: string, value: string) {
      calls.push({ op: "gte", column, value });
      return builder;
    },
    lte(column: string, value: string) {
      calls.push({ op: "lte", column, value });
      return builder;
    },
  };
  return builder;
}

describe("applyMetricDateRange", () => {
  test("applies from and to on the given column", () => {
    const query = fakeBuilder();
    applyMetricDateRange(
      query,
      { from: "2026-01-01", to: "2026-01-31" },
      "metric_date",
    );
    expect(query.calls).toEqual([
      { op: "gte", column: "metric_date", value: "2026-01-01" },
      { op: "lte", column: "metric_date", value: "2026-01-31" },
    ]);
  });

  test("does nothing when the range is empty", () => {
    const query = fakeBuilder();
    applyMetricDateRange(query, {}, "date");
    expect(query.calls).toEqual([]);
  });

  test("applies only the bound that is set", () => {
    const fromOnly = fakeBuilder();
    applyMetricDateRange(fromOnly, { from: "2026-02-01" }, "date");
    expect(fromOnly.calls).toEqual([
      { op: "gte", column: "date", value: "2026-02-01" },
    ]);

    const toOnly = fakeBuilder();
    applyMetricDateRange(toOnly, { to: "2026-02-28" }, "date");
    expect(toOnly.calls).toEqual([
      { op: "lte", column: "date", value: "2026-02-28" },
    ]);
  });
});
