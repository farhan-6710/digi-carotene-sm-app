import { BENCHMARK_MODE_OPTIONS } from "@/features/growth-and-analytics/constants/learning/benchmarkDrawer";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

/** Auto / Manual / Client target switch. */
export function BenchmarkModeButtons({ values, onFieldChange }) {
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
