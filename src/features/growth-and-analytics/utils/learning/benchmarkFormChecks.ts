import type {
  AutoBenchmarkPreview,
  BenchmarkMode,
  BenchmarkValues,
  CampaignKpiConfig,
} from "@/features/growth-and-analytics/types/benchmarks";

/** Frequency needs a valid min–max band when it is a tracked KPI and the mode is not auto. */
export function isFrequencyRangeOk(
  kpiConfig: CampaignKpiConfig,
  mode: BenchmarkMode,
  manualValues: BenchmarkValues,
): boolean {
  return kpiConfig.primaryKpi !== "frequency" &&
    !kpiConfig.secondaryKpis.includes("frequency")
    ? true
    : mode === "auto"
      ? true
      : (() => {
          const min = manualValues.frequency_min;
          const max = manualValues.frequency_max;
          return (
            typeof min === "number" &&
            typeof max === "number" &&
            min > 0 &&
            max >= min
          );
        })();
}

/** Manual and client targets need a positive primary KPI (or a valid band for frequency). */
export function isPrimaryTargetOk(
  kpiConfig: CampaignKpiConfig,
  mode: BenchmarkMode,
  manualValues: BenchmarkValues,
  frequencyOk: boolean,
): boolean {
  return mode === "auto"
    ? true
    : kpiConfig.primaryKpi === "frequency"
      ? frequencyOk
      : (manualValues[kpiConfig.primaryKpi] ?? 0) > 0;
}

export function canSaveBenchmarkForm(input: {
  saving: boolean;
  mode: BenchmarkMode;
  reason: string;
  previewStatus: AutoBenchmarkPreview["status"];
  primaryOk: boolean;
  frequencyOk: boolean;
}): boolean {
  const { saving, mode, reason, previewStatus, primaryOk, frequencyOk } = input;
  return (
    !saving &&
    !(mode === "manual" && !reason.trim()) &&
    !(mode === "auto" && previewStatus === "insufficient_data") &&
    primaryOk &&
    (mode === "auto" || frequencyOk)
  );
}
