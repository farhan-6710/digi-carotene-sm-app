import { describe, expect, test } from "bun:test";

import {
  benchmarkSummary,
  countActiveChangeFilters,
} from "@/features/growth-and-analytics/utils/learning/campaignChangeFormat";

describe("countActiveChangeFilters", () => {
  test("counts filters that differ from the defaults", () => {
    expect(countActiveChangeFilters({ range: "60", category: "all", status: "all", madeBy: "all" })).toBe(0);
    expect(countActiveChangeFilters({ range: "30", category: "budget", status: "all", madeBy: "me" })).toBe(3);
  });
});

describe("benchmarkSummary", () => {
  test("describes mode and method", () => {
    expect(benchmarkSummary(null)).toBe("No benchmark yet");
    expect(benchmarkSummary({ mode: "auto", method: "top3" })).toBe("Auto · top 3 windows");
    expect(benchmarkSummary({ mode: "auto", method: "p80" })).toBe("Auto · 80th percentile");
    expect(benchmarkSummary({ mode: "client_target", method: null })).toBe("Client target");
    expect(benchmarkSummary({ mode: "manual", method: null })).toBe("Manual target");
  });
});
