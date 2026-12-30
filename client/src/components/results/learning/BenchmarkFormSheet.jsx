import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { BenchmarkAutoSettings } from "@/components/results/learning/BenchmarkAutoSettings";
import { BenchmarkNoteFields } from "@/components/results/learning/BenchmarkNoteFields";
import { BenchmarkOptions } from "@/components/results/learning/BenchmarkOptions";
import { BenchmarkTargetRow } from "@/components/results/learning/BenchmarkTargetRow";
import { FormSheet } from "@/components/shared/FormSheet";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { BENCHMARK_MODE_OPTIONS, BENCHMARK_MODE_TEXT } from "@/constants/results/learning/learning";
import { createBenchmark } from "@/services/results/benchmarksService";
import { computeAutoBenchmark } from "@/utils/results/learning/autoBenchmark";
import {
  buildBenchmarkSaveFields,
  canSaveBenchmarkForm,
  initialBenchmarkForm,
  isFrequencyRangeOk,
  isPrimaryTargetOk,
} from "@/utils/results/learning/benchmarkForm";
import { getLastWeekKpis } from "@/utils/results/learning/benchmarkTargetFields";
import { refreshBenchmarks } from "@/utils/results/learning/refreshBenchmarks";
import { showToast } from "@/utils/shared/showToast";

// Sets a new benchmark. It starts from the one in use, and Auto shows its targets right away
export function BenchmarkFormSheet({ view, days, item, onClose }) {
  const queryClient = useQueryClient();
  const { kpiConfig, benchmark, kpiKeys, currencyCode } = view;
  const [saved] = useState(() => ({ values: initialBenchmarkForm(benchmark), targets: benchmark?.values ?? {} }));
  const [values, setValues] = useState(saved.values);
  const [typedTargets, setTypedTargets] = useState(saved.targets);
  const { mode, reason } = values;
  const changeField = (field, value) => setValues((prev) => ({ ...prev, [field]: value }));

  const preview = useMemo(() => computeAutoBenchmark(days, { ...kpiConfig, ...values }), [days, kpiConfig, values]);
  const lastWeek = useMemo(() => getLastWeekKpis(days), [days]);
  const targets = mode === "auto" ? preview.values : typedTargets;

  // Save the benchmark. The panel closes only when it worked, so a failed save keeps what was typed
  const { mutate: save, isPending: isSaving } = useMutation({
    mutationFn: () =>
      createBenchmark({
        ad_account_id: item.adAccountId,
        level: item.level,
        item_id: item.itemId,
        ...buildBenchmarkSaveFields(values, preview, targets),
      }),
    onSuccess: ({ status }) => {
      showToast("success", status === "pending" ? "Benchmark sent for approval." : "Benchmark saved.");
      onClose();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => refreshBenchmarks(queryClient, item.adAccountId, item.level, item.itemId),
  });

  const frequencyOk = isFrequencyRangeOk(kpiConfig, mode, typedTargets);
  const canSave = canSaveBenchmarkForm({
    saving: isSaving,
    mode,
    reason,
    previewStatus: preview.status,
    primaryOk: isPrimaryTargetOk(kpiConfig, mode, typedTargets, frequencyOk),
    frequencyOk,
  });

  return (
    <FormSheet
      title={benchmark ? "Edit benchmark" : "Set benchmark"}
      description={view.name}
      hasUnsavedChanges={JSON.stringify({ values, targets: typedTargets }) !== JSON.stringify(saved)}
      isSaving={isSaving}
      canSave={canSave}
      onSave={() => save()}
      onClose={onClose}
    >
      <div className="space-y-2">
        <ViewSwitch
          label="Target source"
          items={BENCHMARK_MODE_OPTIONS.map((option) => ({ ...option, disabled: isSaving }))}
          value={mode}
          onChange={(next) => changeField("mode", next)}
        />
        <p className="text-muted-foreground">{BENCHMARK_MODE_TEXT[mode]}</p>
      </div>

      <div className="divide-y border-y">
        {kpiKeys.map((key) => (
          <BenchmarkTargetRow
            key={key}
            kpiKey={key}
            isMain={key === kpiConfig.primary_kpi}
            targets={targets}
            lastWeek={lastWeek}
            currencyCode={currencyCode}
            onChange={mode === "auto" ? undefined : setTypedTargets}
            disabled={isSaving}
          />
        ))}
      </div>

      {mode === "auto" ? (
        <BenchmarkAutoSettings values={values} onFieldChange={changeField} preview={preview} disabled={isSaving} />
      ) : null}
      <BenchmarkNoteFields values={values} onFieldChange={changeField} disabled={isSaving} />
      <BenchmarkOptions values={values} onFieldChange={changeField} disabled={isSaving} />
    </FormSheet>
  );
}
