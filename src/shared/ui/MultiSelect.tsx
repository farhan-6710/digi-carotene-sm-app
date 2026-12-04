import { Check, ChevronDown, Minus } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import type { MultiSelectProps } from "@/shared/types/components";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

function SelectionMark({
  checked,
  partial,
}: {
  checked: boolean;
  partial?: boolean;
}) {
  return (
    <span
      className={cn(
        "flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
        checked || partial
          ? "border-primary bg-primary text-primary-foreground"
          : "border-muted-foreground/40 bg-background",
      )}
    >
      {checked ? <Check className="size-2.5 stroke-[3.5]" /> : null}
      {partial && !checked ? <Minus className="size-2.5 stroke-[3.5]" /> : null}
    </span>
  );
}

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
  const [open, setOpen] = useState(false);

  const labelByValue = useMemo(
    () => new Map(options.map((option) => [option.value, option.label])),
    [options],
  );

  const availableOptions = useMemo(
    () => options.filter((option) => !excludeValues.includes(option.value)),
    [excludeValues, options],
  );

  const groupedRows = useMemo(() => {
    const rows: Array<
      | { type: "group"; label: string }
      | { type: "option"; option: (typeof availableOptions)[number] }
    > = [];
    let lastGroup: string | undefined;

    for (const option of availableOptions) {
      const group = option.group?.trim();
      if (group && group !== lastGroup) {
        rows.push({ type: "group", label: group });
        lastGroup = group;
      }
      rows.push({ type: "option", option });
    }

    return rows;
  }, [availableOptions]);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    onOpenChange?.(nextOpen);
  };

  const availableValues = useMemo(
    () => availableOptions.map((option) => option.value),
    [availableOptions],
  );
  const selectedAvailableCount = availableValues.filter((optionValue) =>
    value.includes(optionValue),
  ).length;
  const allSelected =
    availableValues.length > 0 &&
    selectedAvailableCount === availableValues.length;
  const someSelected = selectedAvailableCount > 0 && !allSelected;

  const toggleValue = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((entry) => entry !== optionValue));
      return;
    }

    onChange([...value, optionValue]);
  };

  const selectAll = () => onChange(availableValues);
  const deselectAll = () => onChange([]);

  const listBody: ReactNode = isLoading ? (
    <p className="px-3 py-2 text-sm text-muted-foreground">Loading...</p>
  ) : availableOptions.length === 0 ? (
    <p className="px-3 py-2 text-sm text-muted-foreground">{emptyMessage}</p>
  ) : (
    <>
      {availableOptions.length >= 2 ? (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-2 py-1.5">
          <button
            type="button"
            role="checkbox"
            aria-checked={allSelected ? true : someSelected ? "mixed" : false}
            onClick={allSelected ? deselectAll : selectAll}
            className="flex min-w-0 items-center gap-3 rounded-lg px-3 py-1.5 text-left text-sm transition-colors hover:bg-muted/60"
          >
            <SelectionMark checked={allSelected} partial={someSelected} />
            <span className="font-medium text-foreground">
              {allSelected ? "Deselect all" : "Select all"}
            </span>
          </button>
          <span className="pr-2 text-xs text-muted-foreground tabular-nums">
            {selectedAvailableCount} selected
          </span>
        </div>
      ) : null}
      <div
        className="min-h-0 max-h-72 flex-1 overflow-y-auto overscroll-contain p-2"
        onWheel={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col gap-1">
          {groupedRows.map((row) => {
            if (row.type === "group") {
              return (
                <p
                  key={`group-${row.label}`}
                  className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase"
                >
                  {row.label}
                </p>
              );
            }

            const { option } = row;
            const isSelected = value.includes(option.value);

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleValue(option.value)}
                className={cn(
                  "flex w-full min-w-0 items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-muted/60",
                  isSelected
                    ? "bg-primary/10 text-primary"
                    : "text-foreground hover:bg-muted",
                )}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <SelectionMark checked={isSelected} />
                  <span className="truncate font-normal text-foreground">
                    {option.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const selectedLabels = useMemo(
    () =>
      value.map(
        (selectedValue) =>
          labelByValue.get(selectedValue) ?? fallbackSelectedLabel,
      ),
    [fallbackSelectedLabel, labelByValue, value],
  );

  const selectedSummary = selectedLabels.join(", ");
  const previewLimit = 4;
  const isTruncated = selectedLabels.length > previewLimit;
  const selectedPreview = isTruncated
    ? `${selectedLabels.slice(0, previewLimit).join(", ")}…`
    : selectedSummary;

  const trigger = (
    <Popover open={open} onOpenChange={handleOpenChange} modal>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          title={value.length > 0 ? selectedSummary : undefined}
          className="h-auto w-full min-w-0 justify-between gap-2 overflow-hidden rounded-lg border border-ring/60 px-3 py-2 text-sm font-medium text-foreground shadow-xs hover:bg-muted/50 dark:border-input dark:bg-muted/40"
        >
          {value.length === 0 ? (
            <span className="min-w-0 flex-1 truncate text-left font-normal text-muted-foreground">
              {placeholder}
            </span>
          ) : (
            <span className="line-clamp-2 min-w-0 flex-1 overflow-hidden text-left text-sm leading-5 font-normal text-ellipsis text-foreground">
              {selectedPreview}
            </span>
          )}
          <ChevronDown
            className={cn(
              "size-3.5 shrink-0 opacity-50 transition-transform",
              open && "rotate-180",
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
        {listBody}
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
