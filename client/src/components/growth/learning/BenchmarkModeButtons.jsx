import { BENCHMARK_MODE_OPTIONS } from "@/constants/growth/learning/learning";
import { ViewSwitch } from "@/components/shared/ViewSwitch";

// Auto / Manual / Client target switch
export function BenchmarkModeButtons({ values, onFieldChange }) {
  return (
    <ViewSwitch
      label="Benchmark mode"
      items={BENCHMARK_MODE_OPTIONS}
      value={values.mode}
      onChange={(mode) => onFieldChange("mode", mode)}
      size="sm"
    />
  );
}
