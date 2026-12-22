import { BENCHMARK_MODE_OPTIONS } from "@/constants/growth/learning/benchmarkDrawer";
import { SegmentedControl } from "@/components/shared/SegmentedControl";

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
