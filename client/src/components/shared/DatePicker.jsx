import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FIELD_LABEL_CLASS, FILTER_ON_CLASS } from "@/constants/shared/formStyles";
import { parseIsoDay, toIsoDay } from "@/utils/shared/isoDay";

// A button that shows the chosen day and opens a calendar. isActive: it is a filter that is on
export function DatePicker({
  label,
  value,
  onChange,
  disabled = false,
  placeholder = "Select date",
  onClear,
  isActive = false,
}) {
  const [open, setOpen] = useState(false);
  const selectedDate = parseIsoDay(value || null);

  const displayValue = selectedDate
    ? format(selectedDate, "MMMM do yyyy")
    : placeholder;

  const picker = (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn("w-full justify-start px-2.5 font-normal", isActive && FILTER_ON_CLASS)}
        >
          <CalendarIcon className="text-muted-foreground" aria-hidden="true" />
          <span className={cn("truncate", !selectedDate && "text-muted-foreground")}>
            {displayValue}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="z-100 w-auto p-0" align="start" collisionPadding={8}>
        <Calendar
          mode="single"
          autoFocus
          selected={selectedDate}
          defaultMonth={selectedDate}
          onSelect={(date) => {
            if (!date) {
              return;
            }

            onChange(toIsoDay(date));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );

  if (!label) {
    return picker;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className={FIELD_LABEL_CLASS}>
          {label}
        </span>
        {value && onClear ? (
          <Button
            type="button"
            variant="link"
            size="inline"
            className="text-muted-foreground"
            onClick={onClear}
            disabled={disabled}
          >
            <X className="size-3" aria-hidden="true" />
            Clear
          </Button>
        ) : null}
      </div>
      {picker}
    </div>
  );
}
