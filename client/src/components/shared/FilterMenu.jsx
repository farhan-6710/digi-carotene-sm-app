import { ChevronDown } from "lucide-react";

import { FilterCount } from "@/components/shared/FilterCount";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// A filter with several choices, or the choice of columns. The button reads "Owner 2". Icon: in front of the name, for a
// button that stands by itself. isActive: whether it is marked as a filter that is on
export function FilterMenu({
  label,
  Icon,
  options,
  value,
  onChange,
  onOpenChange,
  disabled = false,
  isActive = value.length > 0,
}) {
  const toggle = (option) =>
    onChange(value.includes(option) ? value.filter((entry) => entry !== option) : [...value, option]);

  return (
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          className={cn(
            "min-w-32 justify-between",
            isActive && "border-primary/50 bg-primary/5",
          )}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            {Icon ? <Icon aria-hidden="true" /> : null}
            {label}
            {value.length > 0 ? <FilterCount count={value.length} /> : null}
          </span>
          <ChevronDown className="opacity-50" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="z-[80] w-60 gap-0 p-1">
        <div className="max-h-72 overflow-y-auto" onWheel={(event) => event.stopPropagation()}>
          {options.length === 0 ? <p className="px-2 py-1.5 text-muted-foreground">No options.</p> : null}
          {options.map((option) => (
            <label
              key={option.value}
              className="flex min-h-8 cursor-pointer max-md:min-h-11 items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
            >
              <Checkbox checked={value.includes(option.value)} onCheckedChange={() => toggle(option.value)} />
              <span className="truncate">{option.label}</span>
            </label>
          ))}
        </div>
        {value.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-1 w-full justify-start"
            onClick={() => onChange([])}
          >
            Clear {label.toLowerCase()}
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
