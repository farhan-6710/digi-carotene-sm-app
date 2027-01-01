import { useState } from "react";
import { CalendarIcon, ChevronDown } from "lucide-react";

import { PeriodDates } from "@/components/shared/PeriodDates";
import { PeriodMonths } from "@/components/shared/PeriodMonths";
import { PeriodPresets } from "@/components/shared/PeriodPresets";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FILTER_ON_CLASS } from "@/constants/shared/formStyles";
import { PERIOD_PRESETS } from "@/constants/shared/periods";
import { cn } from "@/lib/utils";
import { formatPeriod } from "@/utils/shared/periods";

// One button with the chosen period. It opens the quick choices, and beside them the months of a year or a
// calendar for own dates.
// value: see constants/shared/periods, null when nothing is chosen. A page without quick choices or dates turns
// them off. size: "default" in the header of a page and in the popup of TableFilters. isActive: it is a filter that is on
export function PeriodPicker({
  value,
  onChange,
  presets = PERIOD_PRESETS,
  hasDates = true,
  label = "Period",
  size = "sm",
  isActive = false,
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
        <Button
          type="button"
          variant="outline"
          size={size}
          aria-label={`${label}: ${text}`}
          className={cn(isActive && FILTER_ON_CLASS)}
        >
          <CalendarIcon className="text-muted-foreground" aria-hidden="true" />
          <span className="mr-auto truncate tabular-nums">{text}</span>
          <ChevronDown className="text-muted-foreground" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={8}
        className="z-[80] max-h-(--radix-popover-content-available-height) w-auto gap-0 overflow-y-auto p-0 sm:flex-row"
      >
        {presets.length > 0 || hasDates ? (
          <PeriodPresets
            presets={presets}
            value={value}
            onChoose={choose}
            showsDates={showDates}
            onChooseDates={hasDates ? () => setShowDates(true) : undefined}
          />
        ) : null}
        {showDates ? (
          <PeriodDates value={value} onApply={choose} onBack={() => setShowDates(false)} />
        ) : (
          <PeriodMonths value={value} onChoose={choose} />
        )}
      </PopoverContent>
    </Popover>
  );
}
