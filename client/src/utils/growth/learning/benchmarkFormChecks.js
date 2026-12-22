/** Frequency needs a valid min–max band when it is a tracked KPI and the mode is not auto. */
export function isFrequencyRangeOk(kpiConfig, mode, manualValues) {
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
export function isPrimaryTargetOk(kpiConfig, mode, manualValues, frequencyOk) {
  return mode === "auto"
    ? true
    : kpiConfig.primaryKpi === "frequency"
      ? frequencyOk
      : (manualValues[kpiConfig.primaryKpi] ?? 0) > 0;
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
