import { ChevronDown } from "lucide-react";

import { MultiSelectList } from "@/shared/components/MultiSelectList";
import { useMultiSelect } from "@/shared/hooks/useMultiSelect";
import { cn } from "@/shared/lib/utils";
import type { MultiSelectProps } from "@/shared/types/selectControls";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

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
  fallbackSelectedLabel = "Selected",
  onOpenChange,
}: MultiSelectProps) {
  const select = useMultiSelect({ value, onChange, options, onOpenChange, excludeValues, fallbackSelectedLabel });

  const trigger = (
    <Popover open={select.open} onOpenChange={select.handleOpenChange} modal>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          title={value.length > 0 ? select.selectedSummary : undefined}
          className="h-auto w-full min-w-0 justify-between gap-2 overflow-hidden rounded-lg border border-ring/60 px-3 py-2 text-sm font-medium text-foreground shadow-xs hover:bg-muted/50 dark:border-input dark:bg-muted/40"
        >
          {value.length === 0 ? (
            <span className="min-w-0 flex-1 truncate text-left font-normal text-muted-foreground">
              {placeholder}
            </span>
          ) : (
            <span className="line-clamp-2 min-w-0 flex-1 overflow-hidden text-left text-sm leading-5 font-normal text-ellipsis text-foreground">
              {select.selectedPreview}
            </span>
          )}
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 opacity-50 transition-transform",
              select.open && "rotate-180",
            )}
            aria-hidden="true"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="bottom"
        collisionPadding={8}
        className="z-100 flex max-h-[min(20rem,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) flex-col gap-0 overflow-hidden p-0 shadow-2xl"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onWheel={(event) => event.stopPropagation()}
      >
        <MultiSelectList
          rows={select.rows}
          value={value}
          isLoading={isLoading}
          emptyMessage={emptyMessage}
          showSelectAll={select.availableOptions.length >= 2}
          allSelected={select.allSelected}
          someSelected={select.someSelected}
          selectedCount={select.selectedCount}
          onToggleAll={select.toggleAll}
          onToggle={select.toggle}
        />
      </PopoverContent>
    </Popover>
  );

  if (!label) {
    return trigger;
  }

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-muted-foreground">
        {label}
      </span>
      {trigger}
    </div>
  );
}
