import type { BenchmarkFormSectionProps } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import { Checkbox } from "@/shared/ui/checkbox";
import { Switch } from "@/shared/ui/switch";

/** Suggest-update checkbox and, for auto benchmarks, the auto-advance switch. */
export function BenchmarkOptions({ values, onFieldChange }: BenchmarkFormSectionProps) {
  const { mode, suggestUpdates, autoAdvance } = values;

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <label className="flex items-start gap-3 text-sm">
        <Checkbox
          checked={suggestUpdates}
          onCheckedChange={(checked) =>
            onFieldChange("suggestUpdates", checked === true)
          }
          className="mt-0.5"
        />
        <span>
          <span className="font-medium text-foreground">
            Suggest an update
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            When the campaign beats this benchmark for 7 days.
          </span>
        </span>
      </label>
      {mode === "auto" ? (
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <div>
            <p className="text-sm font-medium text-foreground">
              Auto-advance
            </p>
            <p className="text-xs text-muted-foreground">
              Apply new best without asking.
            </p>
          </div>
          <Switch checked={autoAdvance} onCheckedChange={(checked) => onFieldChange("autoAdvance", checked)} />
        </div>
      ) : null}
    </section>
  );
}
