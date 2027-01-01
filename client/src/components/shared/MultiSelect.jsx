import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { MultiSelectOptionList } from "@/components/shared/MultiSelectOptionList";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// The button shows this many names, then "…"
const MOST_NAMES = 4;

// A form field to pick several options. An option with a `group` stands under the name of its group
export function MultiSelect({
  id,
  value,
  onChange,
  options,
  isLoading = false,
  disabled = false,
  label,
  placeholder = "Select options",
  emptyMessage = "No options available.",
  excludeValues = [],
  onOpenChange,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const changeOpen = (open) => {
    setIsOpen(open);
    onOpenChange?.(open);
  };

  const names = value.map((chosen) => options.find((option) => option.value === chosen)?.label ?? "Selected");
  const allNames = names.join(", ");
  const shownNames = names.length > MOST_NAMES ? `${names.slice(0, MOST_NAMES).join(", ")}…` : allNames;

  const field = (
    <Popover open={isOpen} onOpenChange={changeOpen} modal>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          title={allNames || undefined}
          className="h-auto min-h-9 w-full min-w-0 justify-between px-2.5 py-1 font-normal whitespace-normal"
        >
          <span className={cn("line-clamp-2 min-w-0 flex-1 text-left", value.length === 0 && "text-muted-foreground")}>
            {value.length === 0 ? placeholder : shownNames}
          </span>
          <ChevronDown className="text-muted-foreground" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={8}
        className="z-100 max-h-[min(20rem,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) gap-0 overflow-hidden p-0"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onWheel={(event) => event.stopPropagation()}
      >
        <MultiSelectOptionList
          options={options.filter((option) => !excludeValues.includes(option.value))}
          value={value}
          onChange={onChange}
          isLoading={isLoading}
          emptyMessage={emptyMessage}
        />
      </PopoverContent>
    </Popover>
  );

  if (!label) return field;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={FIELD_LABEL_CLASS}>
        {label}
      </label>
      {field}
    </div>
  );
}
