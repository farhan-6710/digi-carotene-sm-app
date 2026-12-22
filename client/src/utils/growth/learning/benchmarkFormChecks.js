/** Frequency needs a valid min–max band when it is a tracked KPI and the mode is not auto. */
export function isFrequencyRangeOk(kpiConfig, mode, manualValues) {
  return kpiConfig.primary_kpi !== "frequency" &&
    !kpiConfig.secondary_kpis.includes("frequency")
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
export function isPrimaryTargetOk(kpiConfig, mode, manualValues, frequencyOk) {
  return mode === "auto"
    ? true
    : kpiConfig.primary_kpi === "frequency"
      ? frequencyOk
      : (manualValues[kpiConfig.primary_kpi] ?? 0) > 0;
}

export function canSaveBenchmarkForm(input) {
  const { saving, mode, reason, previewStatus, primaryOk, frequencyOk } = input;
  return (
    !saving &&
    !(mode === "manual" && !reason.trim()) &&
    !(mode === "auto" && previewStatus === "insufficient_data") &&
    primaryOk &&
    (mode === "auto" || frequencyOk)
  );
}
