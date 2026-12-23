import { ChevronDown } from "lucide-react";

import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useMultiSelect } from "@/hooks/shared/useMultiSelect";
import { cn } from "@/lib/utils";

const OPTION_CLASS = "flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-muted";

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
  const select = useMultiSelect({ value, onChange, options, onOpenChange, excludeValues });

  const list = isLoading ? (
    <RowsSkeleton rows={3} className="px-3" />
  ) : select.rows.length === 0 ? (
    <p className="px-3 py-2 text-muted-foreground">{emptyMessage}</p>
  ) : (
    <>
      {select.availableOptions.length > 1 ? (
        <label className={cn(OPTION_CLASS, "m-1 shrink-0 font-medium")}>
          <Checkbox
            checked={select.allSelected || (select.someSelected ? "indeterminate" : false)}
            onCheckedChange={select.toggleAll}
          />
          {select.allSelected ? "Deselect all" : "Select all"}
          <span className="ml-auto text-xs font-normal text-muted-foreground tabular-nums">
            {select.selectedCount} selected
          </span>
        </label>
      ) : null}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain border-t p-1">
        {select.rows.map((row) =>
          row.type === "group" ? (
            <p key={`group-${row.label}`} className="px-3 pt-2 pb-1 text-xs font-semibold text-muted-foreground">
              {row.label}
            </p>
          ) : (
            <label key={row.option.value} className={OPTION_CLASS}>
              <Checkbox
                checked={value.includes(row.option.value)}
                onCheckedChange={() => select.toggle(row.option.value)}
              />
              <span className="truncate">{row.option.label}</span>
            </label>
          ),
        )}
      </div>
    </>
  );

  const field = (
    <Popover open={select.open} onOpenChange={select.handleOpenChange} modal>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          title={value.length > 0 ? select.selectedSummary : undefined}
          className="h-auto min-h-10 w-full min-w-0 justify-between py-1.5 font-normal whitespace-normal"
        >
          <span className={cn("line-clamp-2 min-w-0 flex-1 text-left", value.length === 0 && "text-muted-foreground")}>
            {value.length === 0 ? placeholder : select.selectedPreview}
          </span>
          <ChevronDown className="opacity-60" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={8}
        className="z-100 max-h-[min(20rem,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) gap-0 overflow-hidden p-0"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onWheel={(event) => event.stopPropagation()}
      >
        {list}
      </PopoverContent>
    </Popover>
  );

  if (!label) return field;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-xs font-semibold text-muted-foreground">
        {label}
      </label>
      {field}
    </div>
  );
}
