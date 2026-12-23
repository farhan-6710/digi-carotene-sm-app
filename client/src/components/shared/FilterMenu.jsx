import { ChevronDown } from "lucide-react";

import { FILTER_TRIGGER_CLASS } from "@/constants/shared/filterControls";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// Compact many-choice filter (Stage, Owner, Assignee, Columns…): a popover of check boxes.
export function FilterMenu({ label, options, value, onChange, onOpenChange, disabled = false }) {
  const toggle = (option) =>
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);

  return (
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          className={cn(FILTER_TRIGGER_CLASS, "min-w-0 justify-between", value.length > 0 && "border-primary bg-primary/10 text-primary")}
        >
          {label}
          {value.length > 0 ? ` · ${value.length}` : ""}
          <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="z-[80] w-60 gap-0 p-1">
        <div className="max-h-72 overflow-y-auto" onWheel={(event) => event.stopPropagation()}>
          {options.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">No options.</p>
          ) : (
            options.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-muted"
              >
                <Checkbox checked={value.includes(option.value)} onCheckedChange={() => toggle(option.value)} />
                <span className="truncate">{option.label}</span>
              </label>
            ))
          )}
        </div>
        {value.length > 0 ? (
          <button
            type="button"
            onClick={() => onChange([])}
            className="mt-1 w-full border-t border-border px-3 py-2 text-left text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Clear {label.toLowerCase()}
          </button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
