import { describe, expect, test } from "bun:test";

import {
  buildLearningChartModel,
  formatChartValue,
  shortDate,
} from "@/features/growth-and-analytics/utils/learning/learningChartModel";

const POINTS = [
  { date: "2026-03-01", value: 10 },
  { date: "2026-03-02", value: null },
  { date: "2026-03-03", value: 20 },
];

describe("learning chart helpers", () => {
  test("shortDate and value formatting", () => {
    expect(shortDate("2026-03-01")).toBe("03/01");
    expect(shortDate("bad")).toBe("bad");
    expect(formatChartValue("ctr", 0.0123)).toBe("1.23%");
    expect(formatChartValue("frequency", 1.5)).toBe("1.50");
    expect(formatChartValue("cost_per_result", 5)).toBe("5.00");
  });
});

describe("buildLearningChartModel", () => {
  test("no benchmark and no fallback", () => {
    const model = buildLearningChartModel({ points: POINTS, chartKpi: "cost_per_result", benchmark: null });
    expect(model.plottedCount).toBe(2);
    expect(model.benchmarkValue).toBeNull();
    expect(model.showDots).toBe(true);
    expect(model.yDomain).toEqual([9, 21]);
    expect(model.description).toBe("Daily values for the selected KPI in the range above.");
  });

  test("fallback values draw a default line", () => {
    const model = buildLearningChartModel({
      points: POINTS,
      chartKpi: "cost_per_result",
      benchmark: null,
      fallbackValues: { cost_per_result: 30 },
    });
    expect(model.benchmarkValue).toBe(30);
    expect(model.usingDefault).toBe(true);
    expect(model.description).toContain("default benchmark");
  });

  test("frequency uses the band mid and explains the band", () => {
    const model = buildLearningChartModel({
      points: POINTS,
      chartKpi: "frequency",
      benchmark: null,
      fallbackValues: { frequency_min: 1, frequency_max: 3 },
    });
    expect(model.freqRange).toEqual({ min: 1, max: 3 });
    expect(model.benchmarkValue).toBe(2);
  });

  test("no points gives no domain", () => {
    expect(buildLearningChartModel({ points: [], chartKpi: "ctr", benchmark: null }).yDomain).toBeUndefined();
  });
});
