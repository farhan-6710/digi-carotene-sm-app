import { LEARNING_RANGE_OPTIONS } from "@/features/growth-and-analytics/constants/learning/learningRange";
import type { LearningRangeBarProps } from "@/features/growth-and-analytics/types/learningComponents";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Range note and 7 / 14 / 30 day buttons above the KPI cards. */
export function LearningRangeBar({ rangeNote, rangeDays, onRangeDaysChange }: LearningRangeBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        {rangeNote}
      </p>
      <div className="flex flex-wrap gap-2">
        {LEARNING_RANGE_OPTIONS.map((opt) => (
          <Button
            key={opt.days}
            type="button"
            size="sm"
            variant="outline"
            className={cn(
              "rounded-full",
              rangeDays === opt.days &&
                "border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
            )}
            onClick={() => onRangeDaysChange(opt.days)}
          >
            {opt.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
