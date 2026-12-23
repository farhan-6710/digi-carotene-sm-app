import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { LEARNING_RANGE_OPTIONS } from "@/constants/growth/learning/learning";

// Range note and 7 / 14 / 30 day buttons above the KPI cards
export function LearningRangeBar({ rangeNote, rangeDays, onRangeDaysChange }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">
        {rangeNote}
      </p>
      <ViewSwitch label="Days" items={LEARNING_RANGE_OPTIONS} value={rangeDays} onChange={onRangeDaysChange} size="sm" />
    </div>
  );
}
