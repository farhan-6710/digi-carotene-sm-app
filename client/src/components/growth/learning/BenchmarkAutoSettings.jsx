import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { MoreDetails } from "@/components/leads/MoreDetails";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LEAD_FIELD_LABEL_CLASS } from "@/constants/crm/leadFormOptions";
import {
  BENCHMARK_LOOKBACK_DAYS,
  BENCHMARK_METHOD_OPTIONS,
  BENCHMARK_WINDOW_DAYS,
} from "@/constants/growth/learning/learning";
import { formatDay } from "@/utils/growth/learning/learningRange";

const WINDOW_OPTIONS = BENCHMARK_WINDOW_DAYS.map((days) => ({ value: String(days), label: `${days} days` }));
const LOOKBACK_OPTIONS = BENCHMARK_LOOKBACK_DAYS.map((days) => ({ value: String(days), label: `Last ${days} days` }));

// How Auto works out the targets: which periods it used, and the settings to change that
export function BenchmarkAutoSettings({ values, onFieldChange, preview, disabled }) {
  const isTooShort = preview.status === "insufficient_data";
  const periods = preview.windows.map((period) => `${formatDay(period.start)} to ${formatDay(period.end)}`);

  return (
    <div className="space-y-4">
      {isTooShort ? (
        <p>
          There is not enough history for Auto yet.{" "}
          <Button type="button" variant="link" size="inline" onClick={() => onFieldChange("mode", "manual")}>
            Type the targets in
          </Button>
        </p>
      ) : (
        <p>
          Its best periods: {periods.join(", ")}. Chosen out of {preview.eligible}.
        </p>
      )}

      <MoreDetails label="How the best periods are chosen">
        <LeadSelectField
          label="Use"
          value={values.method}
          onChange={(method) => method && onFieldChange("method", method)}
          options={BENCHMARK_METHOD_OPTIONS}
          disabled={disabled}
        />
        <LeadSelectField
          label="Length of a period"
          value={String(values.window_days)}
          onChange={(days) => days && onFieldChange("window_days", Number(days))}
          options={WINDOW_OPTIONS}
          disabled={disabled}
        />
        <LeadSelectField
          label="Look back"
          value={String(values.lookback_days)}
          onChange={(days) => days && onFieldChange("lookback_days", Number(days))}
          options={LOOKBACK_OPTIONS}
          disabled={disabled}
        />
        <div className="space-y-2">
          <Label className={LEAD_FIELD_LABEL_CLASS} htmlFor="benchmark-min-results">Fewest conversions in a period</Label>
          <Input
            id="benchmark-min-results"
            type="number"
            min={1}
            inputMode="numeric"
            value={values.min_results}
            disabled={disabled}
            onChange={(event) => onFieldChange("min_results", Number(event.target.value) || 1)}
          />
        </div>
      </MoreDetails>
    </div>
  );
}
