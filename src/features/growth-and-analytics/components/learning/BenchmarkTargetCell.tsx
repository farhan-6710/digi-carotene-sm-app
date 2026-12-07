import type { BenchmarkTargetCellProps } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import {
  withFrequencyMax,
  withFrequencyMin,
  withManualValue,
} from "@/features/growth-and-analytics/utils/learning/benchmarkManualValues";
import { Input } from "@/shared/ui/input";

/** Target column: read-only in auto mode, inputs (frequency min–max band) otherwise. */
export function BenchmarkTargetCell({
  kpiKey,
  mode,
  target,
  freqRange,
  manualValues,
  onManualValuesChange,
}: BenchmarkTargetCellProps) {
  return (
    <>
      {kpiKey === "frequency" ? (
        mode === "auto" ? (
          <span className="tabular-nums text-foreground">
            {freqRange
              ? freqRange.min === freqRange.max
                ? freqRange.min.toFixed(2)
                : `${freqRange.min.toFixed(2)}–${freqRange.max.toFixed(2)}`
              : "—"}
          </span>
        ) : (
          <div className="flex items-center gap-1.5">
            <Input
              type="number"
              step="any"
              min={0}
              className="h-8 w-[4.5rem]"
              placeholder="Min"
              aria-label="Frequency min"
              value={manualValues.frequency_min ?? ""}
              onChange={(e) =>
                onManualValuesChange((prev) => withFrequencyMin(prev, e.target.value))
              }
            />
            <span className="text-xs text-muted-foreground">–</span>
            <Input
              type="number"
              step="any"
              min={0}
              className="h-8 w-[4.5rem]"
              placeholder="Max"
              aria-label="Frequency max"
              value={manualValues.frequency_max ?? ""}
              onChange={(e) =>
                onManualValuesChange((prev) => withFrequencyMax(prev, e.target.value))
              }
            />
          </div>
        )
      ) : mode === "auto" ? (
        <span className="tabular-nums text-foreground">
          {target?.toFixed(2) ?? "—"}
        </span>
      ) : (
        <Input
          type="number"
          step="any"
          className="h-8"
          value={manualValues[kpiKey] ?? ""}
          onChange={(e) =>
            onManualValuesChange((prev) => withManualValue(prev, kpiKey, e.target.value))
          }
        />
      )}
    </>
  );
}
