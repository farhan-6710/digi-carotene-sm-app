import { useCallback, useMemo, useState } from "react";

import type {
  BenchmarkFormState,
  SetBenchmarkFormProps,
} from "@/features/growth-and-analytics/types/benchmarkDrawer";
import type { BenchmarkValues, CampaignKpiKey } from "@/features/growth-and-analytics/types/benchmarks";
import { computeAutoBenchmark } from "@/features/growth-and-analytics/utils/learning/autoBenchmark";
import {
  canSaveBenchmarkForm,
  isFrequencyRangeOk,
  isPrimaryTargetOk,
} from "@/features/growth-and-analytics/utils/learning/benchmarkFormChecks";
import {
  buildBenchmarkSaveFields,
  currentWindowKpis,
  initialBenchmarkForm,
} from "@/features/growth-and-analytics/utils/learning/benchmarkFormValues";

/** Set-benchmark form: fields start from the current benchmark; auto mode previews live. */
export function useSetBenchmarkForm({ view, dailyRows, onSave }: Omit<SetBenchmarkFormProps, "onClose">) {
  const [values, setValues] = useState<BenchmarkFormState>(() => initialBenchmarkForm(view.benchmark));
  const [manualValues, setManualValues] = useState<BenchmarkValues>(
    view.benchmark?.values ?? {},
  );
  const [saving, setSaving] = useState(false);
  const { mode, method, windowDays, lookbackDays, minResults, reason } = values;

  const onFieldChange = useCallback(
    <Field extends keyof BenchmarkFormState>(field: Field, value: BenchmarkFormState[Field]) => {
      setValues((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const preview = useMemo(
    () =>
      computeAutoBenchmark(dailyRows, {
        windowDays,
        lookbackDays,
        minResults,
        method,
        primaryKpi: view.kpiConfig.primaryKpi,
        primaryDirection: view.kpiConfig.primaryDirection,
        lastGoalChangeAt: view.kpiConfig.lastGoalChangeAt,
      }),
    [
      dailyRows,
      windowDays,
      lookbackDays,
      minResults,
      method,
      view.kpiConfig,
    ],
  );

  const current7d = useMemo(() => currentWindowKpis(dailyRows), [dailyRows]);

  const previewValues = mode === "auto" ? preview.values : manualValues;
  const kpiKeys: CampaignKpiKey[] = [
    view.kpiConfig.primaryKpi,
    ...view.kpiConfig.secondaryKpis.filter(
      (k) => k !== view.kpiConfig.primaryKpi,
    ),
  ];

  const frequencyOk = isFrequencyRangeOk(view.kpiConfig, mode, manualValues);
  const primaryOk = isPrimaryTargetOk(view.kpiConfig, mode, manualValues, frequencyOk);
  const canSave = canSaveBenchmarkForm({
    saving,
    mode,
    reason,
    previewStatus: preview.status,
    primaryOk,
    frequencyOk,
  });

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await onSave(buildBenchmarkSaveFields(values, preview, previewValues));
    } finally {
      setSaving(false);
    }
  };

  return {
    values,
    onFieldChange,
    manualValues,
    setManualValues,
    saving,
    preview,
    current7d,
    previewValues,
    kpiKeys,
    canSave,
    handleSave,
  };
}
