import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// A filter with several choices, or the choice of columns. The button reads "Owner · 2"
export function FilterMenu({ label, options, value, onChange, onOpenChange, disabled = false }) {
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
            value.length > 0 && "border-primary bg-secondary bg-none text-secondary-foreground",
          )}
        >
          {label}
          {value.length > 0 ? ` · ${value.length}` : ""}
          <ChevronDown className="opacity-60" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="z-[80] w-60 gap-0 p-1">
        <div className="max-h-72 overflow-y-auto" onWheel={(event) => event.stopPropagation()}>
          {options.length === 0 ? <p className="px-3 py-2 text-muted-foreground">No options.</p> : null}
          {options.map((option) => (
            <label
              key={option.value}
              className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-3 py-2 hover:bg-muted"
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
