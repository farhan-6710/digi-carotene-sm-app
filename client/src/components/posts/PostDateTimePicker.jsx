import { PostTimeSelect } from "@/components/posts/PostTimeSelect";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/shared/DatePicker";
import {
  formatOptionalPostScheduleLabel,
  formatPostScheduleLabel,
} from "@/utils/posts/postScheduleUtils";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";
import { X } from "lucide-react";

// Picks a day and a time, for a post, a task, a to-do or a meeting. Without `required`, it can be cleared
export function PostDateTimePicker({
  label,
  value,
  onChange,
  required = false,
  disabled = false,
}) {
  const displayLabel = value
    ? formatPostScheduleLabel(value.year, value.month, value.day, value.time)
    : formatOptionalPostScheduleLabel(null, null, null, null);

  const dateValue = value
    ? serializeUrlDate(new Date(value.year, value.month - 1, value.day))
    : "";

  const showClearHeader = Boolean(label) || (!required && value);

  return (
    <div role="group" aria-label={label} className="@container space-y-2">
      {showClearHeader ? (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <span className="block text-xs font-semibold text-muted-foreground">
              {label}
            </span>
          ) : (
            <span />
          )}
          {!required && value ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-auto px-2 py-1 text-muted-foreground"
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
          value={dateValue}
          onChange={(nextDate) => {
            const date = parseUrlDateParam(nextDate);
            if (!date) {
              return;
            }

            onChange({
              year: date.getFullYear(),
              month: date.getMonth() + 1,
              day: date.getDate(),
              time: value?.time ?? "",
            });
          }}
          disabled={disabled}
        />

        <PostTimeSelect
          selectedTime={value?.time ?? ""}
          summaryLabel={displayLabel}
          listLabel={`${(label || "Schedule").replace(" *", "")} times`}
          disabled={disabled || !value}
          onTimeChange={(time) => {
            if (!value) {
              return;
            }

            onChange({ ...value, time });
          }}
        />
      </div>
    </div>
  );
}
