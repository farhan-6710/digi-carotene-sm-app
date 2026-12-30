import { X } from "lucide-react";

import { PostTimeSelect } from "@/components/posts/PostTimeSelect";
import { DatePicker } from "@/components/shared/DatePicker";
import { Button } from "@/components/ui/button";
import { formatPostScheduleLabel } from "@/utils/posts/postScheduleUtils";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";

// Picks a day and a time, for a post, a task, a to-do or a meeting. Without `required`, it can be cleared.
// value: { year, month, day, time }, or null
export function PostDateTimePicker({ label, value, onChange, required = false, disabled = false }) {
  const canClear = !required && Boolean(value);

  // Another day keeps the time
  const changeDate = (nextDate) => {
    const date = parseUrlDateParam(nextDate);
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
          <span className="block text-xs font-semibold text-muted-foreground">{label}</span>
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
          value={value ? serializeUrlDate(new Date(value.year, value.month - 1, value.day)) : ""}
          onChange={changeDate}
          disabled={disabled}
        />
        <PostTimeSelect
          selectedTime={value?.time ?? ""}
          summaryLabel={value ? formatPostScheduleLabel(value.year, value.month, value.day, value.time) : "Not set"}
          disabled={disabled || !value}
          onTimeChange={(time) => onChange({ ...value, time })}
        />
      </div>
    </div>
  );
}
