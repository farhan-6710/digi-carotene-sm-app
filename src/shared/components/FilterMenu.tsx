import { Check, ChevronDown } from "lucide-react";

import type { LeadFilterMenuProps } from "@/features/crm/types/listComponents";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

/** Compact multi-select filter chip (Stage, Owner, Source…). */
export function LeadFilterMenu({ label, options, value, onChange }: LeadFilterMenuProps) {
  const toggle = (option: string) =>
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn("h-8 rounded-lg text-xs", value.length > 0 && "border-primary bg-primary/10 text-primary")}
        >
          {label}
          {value.length > 0 ? ` · ${value.length}` : ""}
          <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="z-[80] w-60 p-1">
        <div className="max-h-72 overflow-y-auto" onWheel={(event) => event.stopPropagation()}>
          {options.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">No options.</p>
          ) : (
            options.map((option) => {
              const checked = value.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={checked}
                  onClick={() => toggle(option.value)}
                  className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded border",
                      checked ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40",
                    )}
                  >
                    {checked ? <Check className="size-3" /> : null}
                  </span>
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })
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
