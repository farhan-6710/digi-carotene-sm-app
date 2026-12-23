import { describe, expect, test } from "vitest";

import {
  buildLearningChartModel,
  formatChartValue,
} from "@/utils/growth/learning/learningChartModel";

const POINTS = [
  { date: "2026-03-01", value: 10 },
  { date: "2026-03-02", value: null },
  { date: "2026-03-03", value: 20 },
];

describe("learning chart helpers", () => {
  test("values keep enough decimals to compare", () => {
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
    expect(model.description).toBeNull();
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
    expect(model.description).toContain("usual day");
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

  test("a rate that was typed as a percentage is drawn as that percentage", () => {
    const model = buildLearningChartModel({ points: POINTS, chartKpi: "ctr", benchmark: { mode: "manual", values: { ctr: 1.2 } } });
    expect(formatChartValue("ctr", model.benchmarkValue)).toBe("1.20%");
  });

  test("no points gives no domain", () => {
    expect(buildLearningChartModel({ points: [], chartKpi: "ctr", benchmark: null }).yDomain).toBeUndefined();
  });
});
