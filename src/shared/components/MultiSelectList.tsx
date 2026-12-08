import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { SelectionMark } from "@/shared/components/SelectionMark";
import { cn } from "@/shared/lib/utils";
import type { MultiSelectListProps } from "@/shared/types/selectControls";

export function MultiSelectList({
  rows,
  value,
  isLoading,
  emptyMessage,
  showSelectAll,
  allSelected,
  someSelected,
  selectedCount,
  onToggleAll,
  onToggle,
}: MultiSelectListProps) {
  if (isLoading) {
    return <RowsSkeleton rows={3} className="px-3" />;
  }
  if (rows.length === 0) {
    return <p className="px-3 py-2 text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <>
      {showSelectAll ? (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-2 py-1.5">
          <button
            type="button"
            role="checkbox"
            aria-checked={allSelected ? true : someSelected ? "mixed" : false}
            onClick={onToggleAll}
            className="flex min-w-0 items-center gap-3 rounded-lg px-3 py-1.5 text-left text-sm transition-colors hover:bg-muted/60"
          >
            <SelectionMark checked={allSelected} partial={someSelected} />
            <span className="font-medium text-foreground">
              {allSelected ? "Deselect all" : "Select all"}
            </span>
          </button>
          <span className="pr-2 text-xs text-muted-foreground tabular-nums">
            {selectedCount} selected
          </span>
        </div>
      ) : null}
    <div
      className="min-h-0 max-h-72 flex-1 overflow-y-auto overscroll-contain p-2"
      onWheel={(event) => event.stopPropagation()}
    >
      <div className="flex flex-col gap-1">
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
          const isSelected = value.includes(option.value);

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onToggle(option.value)}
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
}
