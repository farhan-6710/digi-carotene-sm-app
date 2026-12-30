import { useState } from "react";
import { CalendarIcon, ChevronDown } from "lucide-react";

import { PeriodDates } from "@/components/shared/PeriodDates";
import { PeriodMonths } from "@/components/shared/PeriodMonths";
import { PeriodPresets } from "@/components/shared/PeriodPresets";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { PERIOD_PRESETS } from "@/constants/shared/periods";
import { formatPeriod } from "@/utils/shared/periodUtils";

// One button with the chosen period. It opens the quick choices, the months of a year and a calendar for own dates.
// value: see constants/shared/periods, null when nothing is chosen. A page without quick choices or dates turns
// them off. size: "default" in the header of a page
export function PeriodPicker({
  value,
  onChange,
  presets = PERIOD_PRESETS,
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
            <PeriodPresets presets={presets} value={value} onChoose={choose} />
            <PeriodMonths value={value} onChoose={choose} />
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
