import { describe, expect, test } from "vitest";

import {
  canSaveBenchmarkForm,
  isFrequencyRangeOk,
  isPrimaryTargetOk,
} from "@/utils/growth/learning/benchmarkFormChecks";
import {
  benchmarkPreviewRow,
  buildBenchmarkSaveFields,
  initialBenchmarkForm,
  typedTarget,
} from "@/utils/growth/learning/benchmarkFormValues";
import {
  withFrequencyMax,
  withFrequencyMin,
  withTypedTarget,
} from "@/utils/growth/learning/benchmarkManualValues";

const CONFIG = {
  primary_kpi: "cost_per_result",
  primary_direction: "lower",
  secondary_kpis: ["frequency"],
  min_results: 10,
  last_goal_change_at: null,
};

const PREVIEW = {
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
    expect(isFrequencyRangeOk({ ...CONFIG, secondary_kpis: [] }, "manual", {})).toBe(true);
  });

  test("manual targets need a positive primary value", () => {
    expect(isPrimaryTargetOk(CONFIG, "manual", { cost_per_result: 0 }, true)).toBe(false);
    expect(isPrimaryTargetOk(CONFIG, "manual", { cost_per_result: 5 }, true)).toBe(true);
    expect(isPrimaryTargetOk({ ...CONFIG, primary_kpi: "frequency" }, "manual", {}, false)).toBe(false);
  });

  test("save needs a reason for manual and enough data for auto", () => {
    const base = { saving: false, reason: "", previewStatus: "ok", primaryOk: true, frequencyOk: true };
    expect(canSaveBenchmarkForm({ ...base, mode: "manual" })).toBe(false);
    expect(canSaveBenchmarkForm({ ...base, mode: "manual", reason: "x" })).toBe(true);
    expect(canSaveBenchmarkForm({ ...base, mode: "auto", previewStatus: "insufficient_data" })).toBe(false);
    expect(canSaveBenchmarkForm({ ...base, mode: "auto", saving: true })).toBe(false);
  });
});

describe("benchmark form values", () => {
  test("initial form uses defaults without a benchmark", () => {
    expect(initialBenchmarkForm(null)).toMatchObject({ mode: "auto", method: "top3", window_days: 7, suggest_updates: true });
  });

  test("save fields clear auto-only values for manual", () => {
    const form = { ...initialBenchmarkForm(null), mode: "manual", reason: "  why " };
    const fields = buildBenchmarkSaveFields(form, PREVIEW, { cost_per_result: 9 });
    expect(fields).toMatchObject({ method: null, window_days: null, best_windows: [], eligible_windows: 0, reason: "why", agreed_with: null });
  });

  test("save fields keep the preview for auto", () => {
    const fields = buildBenchmarkSaveFields(initialBenchmarkForm(null), PREVIEW, PREVIEW.values);
    expect(fields).toMatchObject({ method: "top3", eligible_windows: 4, excluded: { low_volume: 1 }, reason: null });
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
    expect(withTypedTarget({ ctr: 1 }, "ctr", "")).toEqual({ ctr: undefined });
  });

  test("a rate is typed as a percentage and saved as a part of 1, also below 1%", () => {
    const targets = withTypedTarget({}, "ctr", "0.8");
    expect(targets.ctr).toBeCloseTo(0.008);
    expect(typedTarget(targets, "ctr")).toBe(0.8);
  });

  test("a rate that was saved as a percentage before still shows the same", () => {
    expect(typedTarget({ ctr: 1.4 }, "ctr")).toBe(1.4);
  });

  test("money is saved as it is typed", () => {
    expect(withTypedTarget({}, "cost_per_result", "60")).toEqual({ cost_per_result: 60 });
  });
});
