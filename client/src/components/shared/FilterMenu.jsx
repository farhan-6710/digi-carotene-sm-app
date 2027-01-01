import { ChevronDown } from "lucide-react";

import { FilterCount } from "@/components/shared/FilterCount";
import { FilterField } from "@/components/shared/FilterField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FILTER_ON_CLASS } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// A filter with several choices, or the choice of columns. In the popup of TableFilters its name stands above it and the
// box shows the choices. In a toolbar use hasNameInside, then the button reads "Owner 2", with an Icon in front.
// isActive: whether it is marked as a filter that is on
export function FilterMenu({
  label,
  Icon,
  options,
  value,
  onChange,
  onOpenChange,
  disabled = false,
  isActive = value.length > 0,
  hasNameInside = false,
}) {
  const toggle = (option) =>
    onChange(value.includes(option) ? value.filter((entry) => entry !== option) : [...value, option]);

  // Until the options are loaded not every name is known, so say how many
  const names = options.filter((option) => value.includes(option.value)).map((option) => option.label);
  const chosenText = names.length === value.length ? names.join(", ") : `${value.length} chosen`;
  const text = value.length === 0 ? "All" : chosenText;

  const menu = (
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size={hasNameInside ? "sm" : "default"}
          disabled={disabled}
          title={hasNameInside ? undefined : text}
          className={cn(
            "min-w-32 justify-between",
            !hasNameInside && "px-2.5 font-normal",
            isActive && FILTER_ON_CLASS,
          )}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            {Icon ? <Icon aria-hidden="true" /> : null}
            <span className="truncate">{hasNameInside ? label : text}</span>
            {value.length > 0 ? <FilterCount count={value.length} /> : null}
          </span>
          <ChevronDown className="text-muted-foreground" aria-hidden="true" />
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

  if (hasNameInside) return menu;
  return (
    <FilterField label={label} onClear={isActive && !disabled ? () => onChange([]) : undefined}>
      {menu}
    </FilterField>
  );
}
