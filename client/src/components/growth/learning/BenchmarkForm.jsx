import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { BenchmarkAutoSettings } from "@/components/growth/learning/BenchmarkAutoSettings";
import { BenchmarkModeButtons } from "@/components/growth/learning/BenchmarkModeButtons";
import { BenchmarkNoteFields } from "@/components/growth/learning/BenchmarkNoteFields";
import { BenchmarkOptions } from "@/components/growth/learning/BenchmarkOptions";
import { BenchmarkPreviewTable } from "@/components/growth/learning/BenchmarkPreviewTable";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";
import { createBenchmark } from "@/services/growth/benchmarksService";
import { computeAutoBenchmark } from "@/utils/growth/learning/autoBenchmark";
import {
  canSaveBenchmarkForm,
  isFrequencyRangeOk,
  isPrimaryTargetOk,
} from "@/utils/growth/learning/benchmarkFormChecks";
import {
  buildBenchmarkSaveFields,
  currentWindowKpis,
  initialBenchmarkForm,
} from "@/utils/growth/learning/benchmarkFormValues";
import { refreshBenchmarks } from "@/utils/growth/learning/refreshBenchmarks";
import { showToast } from "@/utils/shared/showToast";

// The form of the benchmark panel. It starts from the active benchmark, and Auto shows its targets right away
export function BenchmarkForm({ view, days, adAccountId, level, itemId, onClose }) {
  const queryClient = useQueryClient();
  const { kpiConfig } = view;
  const [values, setValues] = useState(() => initialBenchmarkForm(view.benchmark));
  const [manualValues, setManualValues] = useState(view.benchmark?.values ?? {});
  const { mode, reason } = values;
  const changeField = (field, value) => setValues((prev) => ({ ...prev, [field]: value }));

  const preview = useMemo(() => computeAutoBenchmark(days, { ...kpiConfig, ...values }), [days, kpiConfig, values]);
  const current7d = useMemo(() => currentWindowKpis(days), [days]);
  const previewValues = mode === "auto" ? preview.values : manualValues;
  const kpiKeys = [kpiConfig.primary_kpi, ...kpiConfig.secondary_kpis.filter((key) => key !== kpiConfig.primary_kpi)];

  // Save the benchmark. The panel closes only when it worked, so a failed save keeps what was typed
  const { mutate: save, isPending: isSaving } = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () =>
      createBenchmark({
        ad_account_id: adAccountId,
        level,
        item_id: itemId,
        ...buildBenchmarkSaveFields(values, preview, previewValues),
      }),
    onSuccess: ({ status }) => {
      showToast("success", status === "pending" ? "Benchmark submitted for approval." : "Benchmark saved.");
      onClose();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => refreshBenchmarks(queryClient, adAccountId, level, itemId),
  });

  const frequencyOk = isFrequencyRangeOk(kpiConfig, mode, manualValues);
  const canSave = canSaveBenchmarkForm({
    saving: isSaving,
    mode,
    reason,
    previewStatus: preview.status,
    primaryOk: isPrimaryTargetOk(kpiConfig, mode, manualValues, frequencyOk),
    frequencyOk,
  });

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
        <BenchmarkModeButtons values={values} onFieldChange={changeField} />

        {mode === "auto" ? (
          <BenchmarkAutoSettings values={values} onFieldChange={changeField} previewStatus={preview.status} />
        ) : null}

        <BenchmarkPreviewTable
          view={view}
          mode={mode}
          kpiKeys={kpiKeys}
          current7d={current7d}
          previewValues={previewValues}
          manualValues={manualValues}
          onManualValuesChange={setManualValues}
          preview={preview}
        />

        <BenchmarkNoteFields values={values} onFieldChange={changeField} />

        <BenchmarkOptions values={values} onFieldChange={changeField} />
      </div>

      <SheetFooter className="border-t border-border sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" className="rounded-full" disabled={isSaving} onClick={onClose}>
          Cancel
        </Button>
        <Button type="button" className="rounded-full" onClick={() => save()} disabled={!canSave}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving…" : "Save benchmark"}
        </Button>
      </SheetFooter>
    </>
  );
}
