import { BENCHMARK_MODE_OPTIONS } from "@/features/growth-and-analytics/constants/learning/benchmarkDrawer";
import type { BenchmarkFormSectionProps } from "@/features/growth-and-analytics/types/benchmarkDrawer";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Auto / Manual / Client target switch. */
export function BenchmarkModeButtons({ values, onFieldChange }: BenchmarkFormSectionProps) {
  const { mode } = values;

  return (
    <div className="flex flex-wrap gap-2">
      {BENCHMARK_MODE_OPTIONS.map((opt) => (
        <Button
          key={opt.value}
          type="button"
          size="sm"
          variant="outline"
          className={cn(
            "rounded-full",
            mode === opt.value &&
              "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
          )}
          onClick={() => onFieldChange("mode", opt.value)}
        >
          {opt.label}
        </Button>
      ))}
    </div>
  );
}
