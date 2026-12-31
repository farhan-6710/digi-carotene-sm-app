import { X } from "lucide-react";

import { TimeSelect } from "@/components/shared/TimeSelect";
import { DatePicker } from "@/components/shared/DatePicker";
import { Button } from "@/components/ui/button";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { formatPostScheduleLabel } from "@/utils/posts/postDateTime";
import { parseIsoDay, toIsoDay } from "@/utils/shared/isoDay";

// Picks a day and a time, for a post, a task, a to-do or a meeting. Without `required`, it can be cleared.
// value: { year, month, day, time }, or null
export function DateTimePicker({ label, value, onChange, required = false, disabled = false }) {
  const canClear = !required && Boolean(value);

  // Another day keeps the time
  const changeDate = (nextDate) => {
    const date = parseIsoDay(nextDate);
    if (!date) return;
    onChange({
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      time: value?.time ?? "",
    });
  };

  return (
    <div role="group" aria-label={label} className="@container space-y-2">
      {label || canClear ? (
        <div className="flex items-center justify-between gap-2">
          <span className={FIELD_LABEL_CLASS}>{label}</span>
          {canClear ? (
            <Button
              type="button"
              variant="link"
              size="inline"
              className="text-muted-foreground"
              onClick={() => onChange(null)}
              disabled={disabled}
            >
              <X className="size-3" aria-hidden="true" />
              Clear
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* Next to each other when the form is wide enough for both, whatever the size of the window */}
      <div className="grid grid-cols-1 items-center gap-2 @sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <DatePicker
          value={value ? toIsoDay(new Date(value.year, value.month - 1, value.day)) : ""}
          onChange={changeDate}
          disabled={disabled}
        />
        <TimeSelect
          selectedTime={value?.time ?? ""}
          summaryLabel={value ? formatPostScheduleLabel(value.year, value.month, value.day, value.time) : "Not set"}
          disabled={disabled || !value}
          onTimeChange={(time) => onChange({ ...value, time })}
        />
      </div>
    </div>
  );
}
