import { LearningFormField } from "@/features/growth-and-analytics/components/learning/LearningFormField";
import {
  BENCHMARK_LOOKBACK_DAYS,
  BENCHMARK_WINDOW_DAYS,
} from "@/features/growth-and-analytics/constants/learning/campaignLearning";
import type { BenchmarkAutoSettingsProps } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import type { BenchmarkMethod } from "@/features/growth-and-analytics/types/benchmarks";
import { Input } from "@/shared/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

/** Method, window, look-back and minimum results for an auto benchmark. */
export function BenchmarkAutoSettings({ values, onFieldChange, previewStatus }: BenchmarkAutoSettingsProps) {
  const { method, windowDays, lookbackDays, minResults } = values;

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
      <div>
        <h3 className="text-sm font-semibold text-foreground">
          Auto settings
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Built from this campaign’s own best periods.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <LearningFormField label="Method">
          <Select value={method} onValueChange={(value) => onFieldChange("method", value as BenchmarkMethod)}>
            <SelectTrigger className="h-9 w-full" aria-label="Method">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[90]">
              <SelectItem value="top3">Average of top 3</SelectItem>
              <SelectItem value="best">Single best window</SelectItem>
              <SelectItem value="p80">80th percentile</SelectItem>
            </SelectContent>
          </Select>
        </LearningFormField>
        <LearningFormField label="Window length">
          <Select value={String(windowDays)} onValueChange={(value) => onFieldChange("windowDays", Number(value))}>
            <SelectTrigger className="h-9 w-full" aria-label="Window length">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[90]">
              {BENCHMARK_WINDOW_DAYS.map((days) => (
                <SelectItem key={days} value={String(days)}>
                  {days} days
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </LearningFormField>
        <LearningFormField label="Look back">
          <Select value={String(lookbackDays)} onValueChange={(value) => onFieldChange("lookbackDays", Number(value))}>
            <SelectTrigger className="h-9 w-full" aria-label="Look back">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[90]">
              {BENCHMARK_LOOKBACK_DAYS.map((days) => (
                <SelectItem key={days} value={String(days)}>
                  Last {days} days
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </LearningFormField>
        <LearningFormField label="Min results / window" htmlFor="bench-min">
          <Input
            id="bench-min"
            type="number"
            min={1}
            value={minResults}
            onChange={(e) => onFieldChange("minResults", Number(e.target.value) || 1)}
          />
        </LearningFormField>
      </div>
      {previewStatus === "insufficient_data" ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-200">
          Not enough history for auto yet.{" "}
          <button
            type="button"
            className="font-medium underline underline-offset-2"
            onClick={() => onFieldChange("mode", "manual")}
          >
            Switch to Manual
          </button>
        </div>
      ) : null}
    </section>
  );
}
