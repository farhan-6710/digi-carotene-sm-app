import { BenchmarkAutoSettings } from "@/features/growth-and-analytics/components/learning/BenchmarkAutoSettings";
import { BenchmarkModeButtons } from "@/features/growth-and-analytics/components/learning/BenchmarkModeButtons";
import { BenchmarkNoteFields } from "@/features/growth-and-analytics/components/learning/BenchmarkNoteFields";
import { BenchmarkOptions } from "@/features/growth-and-analytics/components/learning/BenchmarkOptions";
import { BenchmarkPreviewTable } from "@/features/growth-and-analytics/components/learning/BenchmarkPreviewTable";
import { useSetBenchmarkForm } from "@/features/growth-and-analytics/hooks/learning/useSetBenchmarkForm";
import type { SetBenchmarkFormProps } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import { Button } from "@/shared/ui/button";
import { SheetFooter } from "@/shared/ui/sheet";

/** Body and footer of the set-benchmark drawer. */
export function SetBenchmarkForm({ view, dailyRows, onSave, onClose }: SetBenchmarkFormProps) {
  const form = useSetBenchmarkForm({ view, dailyRows, onSave });
  const { values, onFieldChange } = form;

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-4">
        <BenchmarkModeButtons values={values} onFieldChange={onFieldChange} />

        {values.mode === "auto" ? (
          <BenchmarkAutoSettings
            values={values}
            onFieldChange={onFieldChange}
            previewStatus={form.preview.status}
          />
        ) : null}

        <BenchmarkPreviewTable
          view={view}
          mode={values.mode}
          kpiKeys={form.kpiKeys}
          current7d={form.current7d}
          previewValues={form.previewValues}
          manualValues={form.manualValues}
          onManualValuesChange={form.setManualValues}
          preview={form.preview}
        />

        <BenchmarkNoteFields values={values} onFieldChange={onFieldChange} />

        <BenchmarkOptions values={values} onFieldChange={onFieldChange} />
      </div>

      <SheetFooter className="border-t border-border sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="button"
          className="rounded-full"
          onClick={form.handleSave}
          disabled={!form.canSave}
        >
          {form.saving ? "Saving…" : "Save benchmark"}
        </Button>
      </SheetFooter>
    </>
  );
}
