import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { cn } from "@/lib/utils";

const OPTION_CLASS = cn(
  "flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors",
  "hover:bg-secondary hover:text-secondary-foreground",
  "focus-visible:bg-secondary focus-visible:text-secondary-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset",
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
  if (isLoading) return <RowsSkeleton rows={3} className="px-3" />;
  if (!hasOptions || rows.length === 0) {
    return (
      <div className="py-4 text-center text-xs text-muted-foreground">
        {hasOptions ? noMatchMessage : emptyMessage}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      {rows.map((row) => {
        if (row.type === "group") {
          return (
            <p
              key={`group-${row.label}`}
              className="px-3 pt-2 pb-1 text-xs font-semibold text-muted-foreground"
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
            className={cn(OPTION_CLASS, selected && "bg-secondary text-secondary-foreground")}
          >
            {option.icon}
            <span className="min-w-0 flex-1 truncate">{option.label}</span>
            {option.badge ? (
              <span className="shrink-0 text-xs font-semibold">{option.badge}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
