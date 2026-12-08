import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import type { ComboBoxOptionListProps } from "@/shared/types/selectControls";
import { comboBoxOptionClassName } from "@/shared/utils/comboBoxUtils";

export function ComboBoxOptionList({
  rows,
  isLoading,
  hasOptions,
  emptyMessage,
  noMatchMessage,
  isSelected,
  onPick,
}: ComboBoxOptionListProps) {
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
              className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase"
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
            className={comboBoxOptionClassName(selected)}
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
