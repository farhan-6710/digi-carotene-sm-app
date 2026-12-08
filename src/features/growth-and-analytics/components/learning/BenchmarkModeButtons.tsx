import { BENCHMARK_MODE_OPTIONS } from "@/features/growth-and-analytics/constants/learning/benchmarkDrawer";
import type { BenchmarkFormSectionProps } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

/** Auto / Manual / Client target switch. */
export function BenchmarkModeButtons({ values, onFieldChange }: BenchmarkFormSectionProps) {
  return (
    <SegmentedControl
      label="Benchmark mode"
      items={BENCHMARK_MODE_OPTIONS}
      value={values.mode}
      onChange={(mode) => onFieldChange("mode", mode)}
      size="sm"
    />
  );
}
