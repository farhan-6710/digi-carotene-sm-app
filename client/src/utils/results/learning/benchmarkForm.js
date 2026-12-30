import {
  BENCHMARK_DEFAULT_LOOKBACK_DAYS,
  BENCHMARK_DEFAULT_METHOD,
  BENCHMARK_DEFAULT_MIN_RESULTS,
  BENCHMARK_DEFAULT_WINDOW_DAYS,
} from "@/constants/results/learning/learning";

// Form fields start from the current benchmark, else the auto defaults
export function initialBenchmarkForm(benchmark) {
  return {
    mode: benchmark?.mode ?? "auto",
    method: benchmark?.method ?? BENCHMARK_DEFAULT_METHOD,
    window_days: benchmark?.window_days ?? BENCHMARK_DEFAULT_WINDOW_DAYS,
    lookback_days: benchmark?.lookback_days ?? BENCHMARK_DEFAULT_LOOKBACK_DAYS,
    min_results: benchmark?.min_results ?? BENCHMARK_DEFAULT_MIN_RESULTS,
    reason: benchmark?.reason ?? "",
    agreed_with: benchmark?.agreed_with ?? "",
    agreed_on: benchmark?.agreed_on ?? "",
    auto_advance: benchmark?.auto_advance ?? false,
    suggest_updates: benchmark?.suggest_updates ?? true,
  };
}

// Without Auto, a campaign that tracks frequency needs a lowest and a highest value
export function isFrequencyRangeOk(kpiConfig, mode, typedTargets) {
  const tracksFrequency = kpiConfig.primary_kpi === "frequency" || kpiConfig.secondary_kpis.includes("frequency");
  if (!tracksFrequency || mode === "auto") return true;
  const { frequency_min: min, frequency_max: max } = typedTargets;
  return min > 0 && max >= min;
}

// Without Auto, the main KPI needs a target above 0
export function isPrimaryTargetOk(kpiConfig, mode, typedTargets, frequencyOk) {
  if (mode === "auto") return true;
  if (kpiConfig.primary_kpi === "frequency") return frequencyOk;
  return (typedTargets[kpiConfig.primary_kpi] ?? 0) > 0;
}

export function canSaveBenchmarkForm({ saving, mode, reason, previewStatus, primaryOk, frequencyOk }) {
  if (saving) return false;
  if (mode === "auto") return previewStatus !== "insufficient_data";
  if (mode === "manual" && !reason.trim()) return false;
  return primaryOk && frequencyOk;
}

// What is sent to the server. The settings of Auto, and who agreed to a client target, only go with that choice
export function buildBenchmarkSaveFields(form, preview, targets) {
  const isAuto = form.mode === "auto";
  const isClientTarget = form.mode === "client_target";
  return {
    mode: form.mode,
    method: isAuto ? form.method : null,
    window_days: isAuto ? form.window_days : null,
    lookback_days: isAuto ? form.lookback_days : null,
    min_results: isAuto ? form.min_results : null,
    values: targets,
    best_windows: isAuto ? preview.windows : [],
    reason: form.reason.trim() || null,
    agreed_with: isClientTarget ? form.agreed_with.trim() || null : null,
    agreed_on: isClientTarget ? form.agreed_on || null : null,
    auto_advance: isAuto && form.auto_advance,
    suggest_updates: form.suggest_updates,
  };
}
