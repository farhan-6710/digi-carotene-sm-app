import { useState } from "react";
import { CalendarIcon, X } from "lucide-react";

import { TimeList } from "@/components/shared/TimeList";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { formatPostScheduleLabel } from "@/utils/posts/postDateTime";

// Picks a day and a time, for a post, a task, a to-do or a meeting: a month with the times beside it. It closes with the
// time. Without `required`, it can be cleared. value: { year, month, day, time }, or null
export function DateTimePicker({ label, value, onChange, required = false, disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const canClear = !required && Boolean(value);
  const day = value ? new Date(value.year, value.month - 1, value.day) : undefined;

  // Another day keeps the time
  const changeDay = (date) => {
    if (!date) return;
    onChange({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), time: value?.time ?? "" });
  };
  const chooseTime = (time) => {
    onChange({ ...value, time });
    setIsOpen(false);
  };

  return (
    <div role="group" aria-label={label} className="space-y-2">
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

      {/* modal: the list of times scrolls inside a form sheet too */}
      <Popover open={isOpen} onOpenChange={setIsOpen} modal>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" disabled={disabled} className="w-full justify-start px-2.5 font-normal">
            <CalendarIcon className="text-muted-foreground" aria-hidden="true" />
            <DateTimeText value={value} />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          collisionPadding={8}
          className="z-100 max-h-(--radix-popover-content-available-height) w-auto gap-0 overflow-y-auto p-0 sm:flex-row"
        >
          <Calendar mode="single" autoFocus selected={day} defaultMonth={day} onSelect={changeDay} />
          <TimeList selectedTime={value?.time ?? ""} onChoose={chooseTime} disabled={!value} />
        </PopoverContent>
      </Popover>
    </div>
  );
}

// The chosen day and time, or what is still missing
function DateTimeText({ value }) {
  if (!value) return <span className="truncate text-muted-foreground">Select date</span>;
  return (
    <span className="truncate">
      {formatPostScheduleLabel(value.year, value.month, value.day, value.time)}
      {value.time.trim() ? null : <span className="text-muted-foreground"> · Select time</span>}
    </span>
  );
}
