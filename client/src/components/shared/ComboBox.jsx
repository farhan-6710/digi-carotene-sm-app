import { ChevronDown } from "lucide-react";

import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { ComboBoxOptionList } from "@/components/shared/ComboBoxOptionList";
import { useComboBox } from "@/hooks/shared/useComboBox";
import { FILTER_ON_CLASS } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";

// A field to pick one option from a list with search. id: for its <label>; without one, listTitle is its name.
// isActive: it is a filter that is on
export function ComboBox({
  id,
  value,
  onChange,
  options,
  isLoading = false,
  disabled = false,
  placeholder = "Search...",
  listTitle = "Select option",
  emptyMessage = "No options available.",
  noMatchMessage = "No matching options found.",
  mode = "value",
  onOpenChange,
  openDownward = false,
  isActive = false,
}) {
  const combo = useComboBox({ value, onChange, options, mode, onOpenChange });

  return (
    <Popover open={combo.open} onOpenChange={combo.handleOpenChange} modal>
      <PopoverAnchor asChild>
        <div className="relative w-full">
          <Input
            id={id}
            role="combobox"
            autoComplete="off"
            aria-expanded={combo.open}
            aria-label={id ? undefined : listTitle}
            value={combo.inputValue}
            onChange={(event) => combo.handleInputChange(event.target.value)}
            onKeyDown={combo.handleKeyDown}
            onClick={combo.handleClick}
            placeholder={placeholder}
            disabled={disabled}
            title={combo.inputValue || undefined}
            className={cn("pr-9 text-ellipsis", isActive && FILTER_ON_CLASS)}
          />
          <ButtonTooltip label="Show the list">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Show the list"
              disabled={disabled}
              onClick={() => combo.handleOpenChange(!combo.open)}
              className="absolute right-0 top-0 flex h-full w-9 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed"
            >
              <ChevronDown
                className={cn("size-4 transition-transform", combo.open && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          </ButtonTooltip>
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        side="bottom"
        avoidCollisions={!openDownward}
        collisionPadding={8}
        className="z-100 flex max-h-[min(20rem,var(--radix-popover-content-available-height))] w-(--radix-popover-trigger-width) flex-col gap-0 overflow-hidden p-0"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onWheel={(event) => event.stopPropagation()}
      >
        <div className="shrink-0 border-b px-3 py-2">
          <p className="text-xs font-semibold text-muted-foreground">{listTitle}</p>
        </div>
        <div
          role="listbox"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1"
          onWheel={(event) => event.stopPropagation()}
        >
          <ComboBoxOptionList
            rows={combo.rows}
            isLoading={isLoading}
            hasOptions={options.length > 0}
            emptyMessage={emptyMessage}
            noMatchMessage={noMatchMessage}
            isSelected={combo.isSelected}
            onPick={combo.pick}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
