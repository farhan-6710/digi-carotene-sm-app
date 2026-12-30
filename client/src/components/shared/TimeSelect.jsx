import { useState } from "react";
import { ChevronDown, Clock3 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { POST_AVAILABLE_TIMES } from "@/constants/posts/postSchedule";
import { cn } from "@/lib/utils";

// Picks a time from a list. summaryLabel: the chosen day and time in words, above the list
export function PostTimeSelect({ selectedTime, summaryLabel, onTimeChange, disabled = false }) {
  const [open, setOpen] = useState(false);

  const chooseTime = (time) => {
    onTimeChange(time);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="listbox"
          className="w-full justify-between font-normal"
        >
          <span className="flex items-center gap-2">
            <Clock3 className="size-3.5 opacity-70" aria-hidden="true" />
            {selectedTime.trim() ? selectedTime : "Select time"}
          </span>
          <ChevronDown className={cn("size-3.5 opacity-50 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        className="z-[100] flex max-h-80 w-[var(--radix-popover-trigger-width)] flex-col gap-0 overflow-hidden p-0 shadow-floating"
        onWheel={(event) => event.stopPropagation()}
      >
        <div className="shrink-0 border-b border-border px-4 py-3">
          <p className="text-center text-sm font-medium">Time</p>
          <p className="mt-1 text-center text-xs text-muted-foreground">{summaryLabel}</p>
        </div>
        <TimeList selectedTime={selectedTime} onChoose={chooseTime} />
      </PopoverContent>
    </Popover>
  );
}

// Every time as a button, below each other
function TimeList({ selectedTime, onChoose }) {
  const isSelected = (time) => time.toLowerCase() === selectedTime.trim().toLowerCase();

  return (
    <div
      role="listbox"
      aria-label="Time"
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
      onWheel={(event) => event.stopPropagation()}
    >
      <div className="grid grid-cols-1 gap-2">
        {POST_AVAILABLE_TIMES.map((time) => (
          <Button
            key={time}
            type="button"
            role="option"
            aria-selected={isSelected(time)}
            size="sm"
            variant={isSelected(time) ? "primary" : "outline"}
            className="w-full shrink-0"
            onClick={() => onChoose(time)}
          >
            {time}
          </Button>
        ))}
      </div>
    </div>
  );
}
