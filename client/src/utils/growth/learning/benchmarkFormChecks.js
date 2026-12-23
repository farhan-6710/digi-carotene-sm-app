// Without Auto, a campaign that tracks frequency needs a lowest and a highest value
export function isFrequencyRangeOk(kpiConfig, mode, manualValues) {
  const tracksFrequency = kpiConfig.primary_kpi === "frequency" || kpiConfig.secondary_kpis.includes("frequency");
  if (!tracksFrequency || mode === "auto") return true;
  const { frequency_min: min, frequency_max: max } = manualValues;
  return typeof min === "number" && typeof max === "number" && min > 0 && max >= min;
}

// Without Auto, the main KPI needs a target above 0
export function isPrimaryTargetOk(kpiConfig, mode, manualValues, frequencyOk) {
  if (mode === "auto") return true;
  if (kpiConfig.primary_kpi === "frequency") return frequencyOk;
  return (manualValues[kpiConfig.primary_kpi] ?? 0) > 0;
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
