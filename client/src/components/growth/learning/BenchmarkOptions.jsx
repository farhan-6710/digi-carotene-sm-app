import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";

/** Suggest-update checkbox and, for auto benchmarks, the auto-advance switch. */
export function BenchmarkOptions({ values, onFieldChange }) {
  const { mode, suggest_updates, auto_advance } = values;

  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-4">
      <label className="flex items-start gap-3 text-sm">
        <Checkbox
          checked={suggest_updates}
          onCheckedChange={(checked) =>
            onFieldChange("suggest_updates", checked === true)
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
          <Switch checked={auto_advance} onCheckedChange={(checked) => onFieldChange("auto_advance", checked)} />
        </div>
      ) : null}
    </section>
  );
}
