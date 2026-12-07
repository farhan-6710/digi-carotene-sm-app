import { describe, expect, test } from "bun:test";

import type { AutoBenchmarkPreview, CampaignKpiConfig } from "@/features/growth-and-analytics/types/benchmarks";
import {
  canSaveBenchmarkForm,
  isFrequencyRangeOk,
  isPrimaryTargetOk,
} from "@/features/growth-and-analytics/utils/learning/benchmarkFormChecks";
import {
  benchmarkPreviewRow,
  buildBenchmarkSaveFields,
  initialBenchmarkForm,
} from "@/features/growth-and-analytics/utils/learning/benchmarkFormValues";
import {
  withFrequencyMax,
  withFrequencyMin,
  withManualValue,
} from "@/features/growth-and-analytics/utils/learning/benchmarkManualValues";

const CONFIG: CampaignKpiConfig = {
  id: "k",
  adAccountId: "a",
  campaignId: "c",
  primaryKpi: "cost_per_result",
  primaryDirection: "lower",
  secondaryKpis: ["frequency"],
  minResults: 10,
  qualifiedCallSeconds: 60,
  lastGoalChangeAt: null,
};

const PREVIEW: AutoBenchmarkPreview = {
  status: "ok",
  values: { cost_per_result: 50 },
  windows: [{ start: "2026-01-01", end: "2026-01-07" }],
  eligible: 4,
  excluded: { low_volume: 1 },
  method: "top3",
};

describe("benchmark form checks", () => {
  test("frequency band is required only for manual modes when frequency is tracked", () => {
    expect(isFrequencyRangeOk(CONFIG, "auto", {})).toBe(true);
    expect(isFrequencyRangeOk(CONFIG, "manual", {})).toBe(false);
    expect(isFrequencyRangeOk(CONFIG, "manual", { frequency_min: 1, frequency_max: 2 })).toBe(true);
    expect(isFrequencyRangeOk(CONFIG, "manual", { frequency_min: 2, frequency_max: 1 })).toBe(false);
    expect(isFrequencyRangeOk({ ...CONFIG, secondaryKpis: [] }, "manual", {})).toBe(true);
  });

  test("manual targets need a positive primary value", () => {
    expect(isPrimaryTargetOk(CONFIG, "manual", { cost_per_result: 0 }, true)).toBe(false);
    expect(isPrimaryTargetOk(CONFIG, "manual", { cost_per_result: 5 }, true)).toBe(true);
    expect(isPrimaryTargetOk({ ...CONFIG, primaryKpi: "frequency" }, "manual", {}, false)).toBe(false);
  });

  test("save needs a reason for manual and enough data for auto", () => {
    const base = { saving: false, reason: "", previewStatus: "ok" as const, primaryOk: true, frequencyOk: true };
    expect(canSaveBenchmarkForm({ ...base, mode: "manual" })).toBe(false);
    expect(canSaveBenchmarkForm({ ...base, mode: "manual", reason: "x" })).toBe(true);
    expect(canSaveBenchmarkForm({ ...base, mode: "auto", previewStatus: "insufficient_data" })).toBe(false);
    expect(canSaveBenchmarkForm({ ...base, mode: "auto", saving: true })).toBe(false);
  });
});

describe("benchmark form values", () => {
  test("initial form uses defaults without a benchmark", () => {
    expect(initialBenchmarkForm(null)).toMatchObject({ mode: "auto", method: "top3", windowDays: 7, suggestUpdates: true });
  });

  test("save fields clear auto-only values for manual", () => {
    const form = { ...initialBenchmarkForm(null), mode: "manual" as const, reason: "  why " };
    const fields = buildBenchmarkSaveFields(form, PREVIEW, { cost_per_result: 9 });
    expect(fields).toMatchObject({ method: null, windowDays: null, bestWindows: [], eligibleWindows: 0, reason: "why", agreedWith: null });
  });

  test("save fields keep the preview for auto", () => {
    const fields = buildBenchmarkSaveFields(initialBenchmarkForm(null), PREVIEW, PREVIEW.values);
    expect(fields).toMatchObject({ method: "top3", eligibleWindows: 4, excluded: { low_volume: 1 }, reason: null });
  });

  test("preview row gap follows the KPI direction", () => {
    const row = benchmarkPreviewRow("cost_per_result", { cost_per_result: 40 }, { cost_per_result: 50 }, "lower");
    expect(row).toMatchObject({ current: 40, target: 50, freqRange: null });
    expect(row.gap).toBeCloseTo(0.2);
  });
});

describe("manual value updaters", () => {
  test("frequency band keeps the mid in sync", () => {
    const withMin = withFrequencyMin({}, "1");
    expect(withMin).toEqual({ frequency_min: 1, frequency: 1 });
    expect(withFrequencyMax(withMin, "3")).toEqual({ frequency_min: 1, frequency_max: 3, frequency: 2 });
  });

  test("blank input clears the value", () => {
    expect(withManualValue({ ctr: 1 }, "ctr", "")).toEqual({ ctr: undefined });
  });
});
