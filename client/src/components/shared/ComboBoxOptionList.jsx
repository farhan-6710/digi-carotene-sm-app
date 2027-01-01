import { Check } from "lucide-react";

import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { cn } from "@/lib/utils";

const OPTION_CLASS = cn(
  "flex min-h-12.5 w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors md:min-h-8.5",
  "outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
);

// The options inside ComboBox, or a message while they load or when none match
export function ComboBoxOptionList({
  rows,
  isLoading,
  hasOptions,
  emptyMessage,
  noMatchMessage,
  isSelected,
  onPick,
}) {
  if (isLoading) return <RowsSkeleton rows={3} className="px-2" />;
  if (!hasOptions || rows.length === 0) {
    return (
      <div className="py-4 text-center text-xs text-muted-foreground">
        {hasOptions ? noMatchMessage : emptyMessage}
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {rows.map((row) => {
        if (row.type === "group") {
          return (
            <p
              key={`group-${row.label}`}
              className="px-2 pt-2 pb-1 text-xs font-semibold text-muted-foreground"
            >
              {row.label}
            </p>
          );
        }

        const { option } = row;
        const selected = isSelected(option);
        return (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={selected}
            onClick={() => onPick(option)}
            className={cn(OPTION_CLASS, selected ? "bg-chosen" : "hover:bg-accent focus-visible:bg-accent")}
          >
            {option.icon}
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            {option.badge ? (
              <span className="shrink-0 text-xs font-semibold">{option.badge}</span>
            ) : null}
            {selected ? <Check className="size-4 shrink-0 text-primary" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
}
