import { BenchmarkAutoSettings } from "@/components/growth/learning/BenchmarkAutoSettings";
import { BenchmarkModeButtons } from "@/components/growth/learning/BenchmarkModeButtons";
import { BenchmarkNoteFields } from "@/components/growth/learning/BenchmarkNoteFields";
import { BenchmarkOptions } from "@/components/growth/learning/BenchmarkOptions";
import { BenchmarkPreviewTable } from "@/components/growth/learning/BenchmarkPreviewTable";
import { useSetBenchmarkForm } from "@/hooks/growth/learning/useSetBenchmarkForm";
import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";

/** Body and footer of the set-benchmark drawer. */
export function SetBenchmarkForm({ view, dailyRows, onSave, onClose }) {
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
