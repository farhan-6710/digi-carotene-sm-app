import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { BREAKDOWN_OPTIONS } from "@/constants/results/campaigns/campaignTables";

// Chooses how a table is split: age, gender, both, or placement
export function BreakdownSelect({ value, onChange }) {
  const selectedLabels = BREAKDOWN_OPTIONS
    .filter((option) => value.includes(option.value))
    .map((option) => option.label);

  const triggerLabel = selectedLabels.length > 0 ? selectedLabels.join(" and ") : "Day";

  const toggle = (option) => {
    const isSelected = value.includes(option.value);

    if (isSelected) {
      onChange(value.filter((item) => item !== option.value));
      return;
    }

    // Exclusive breakdowns (placement) replace everything; picking a
    // non-exclusive one drops any exclusive selection.
    if (option.exclusive) {
      onChange([option.value]);
      return;
    }

    const withoutExclusive = value.filter(
      (item) => !BREAKDOWN_OPTIONS.find((candidate) => candidate.value === item)?.exclusive,
    );
    onChange([...withoutExclusive, option.value]);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <span className="sr-only sm:not-sr-only">Breakdown:</span> {triggerLabel}
          <ChevronDown className="opacity-60" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-48 p-1.5">
        {BREAKDOWN_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2.5 max-sm:min-h-10 rounded-md px-2.5 py-2 text-sm transition-colors hover:bg-secondary"
          >
            <Checkbox checked={value.includes(option.value)} onCheckedChange={() => toggle(option)} />
            {option.label}
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}
