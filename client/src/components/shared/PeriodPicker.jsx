import { useState } from "react";
import { CalendarIcon, ChevronDown } from "lucide-react";

import { PeriodDates } from "@/components/shared/PeriodDates";
import { PeriodMonths } from "@/components/shared/PeriodMonths";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PERIOD_PRESETS } from "@/constants/shared/periods";
import { formatPeriod, isSamePreset } from "@/utils/shared/periodUtils";

// One button with the chosen period. It opens the quick choices, the months of a year and a calendar for own dates.
// value: see constants/shared/periods, null when nothing is chosen. A page without quick choices, months or dates
// turns them off. size: "default" in the header of a page
export function PeriodPicker({
  value,
  onChange,
  presets = PERIOD_PRESETS,
  hasMonths = true,
  hasDates = true,
  label = "Period",
  size = "sm",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showDates, setShowDates] = useState(false);

  // Always open with the first view, or with the calendar when dates are chosen
  const changeOpen = (open) => {
    if (open) setShowDates(hasDates && value?.mode === "range");
    setIsOpen(open);
  };
  const choose = (period) => {
    setIsOpen(false);
    onChange(period);
  };

  const text = value ? formatPeriod(value, presets) : "Choose dates";

  return (
    <Popover open={isOpen} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size={size} aria-label={`${label}: ${text}`}>
          <CalendarIcon className="text-muted-foreground" aria-hidden="true" />
          <span className="truncate tabular-nums">{text}</span>
          <ChevronDown className="opacity-60" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" collisionPadding={8} className="z-[80] w-auto min-w-64">
        {showDates ? (
          <PeriodDates value={value} onApply={choose} onBack={() => setShowDates(false)} />
        ) : (
          <>
            {presets.length > 0 ? (
              <div className="grid grid-cols-2 gap-1">
                {presets.map((preset) => {
                  const isChosen = isSamePreset(preset.value, value);
                  return (
                    <Button
                      key={preset.label}
                      type="button"
                      size="sm"
                      variant={isChosen ? "default" : "ghost"}
                      aria-pressed={isChosen}
                      onClick={() => choose(preset.value)}
                    >
                      {preset.label}
                    </Button>
                  );
                })}
              </div>
            ) : null}
            {hasMonths ? <PeriodMonths value={value} onChoose={choose} /> : null}
            {hasDates ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setShowDates(true)}>
                Choose dates
              </Button>
            ) : null}
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
