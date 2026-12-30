import { RowCheckbox } from "@/components/shared/RowCheckbox";

// Puts the column with the "select all" check box in front of the others, when rows can be ticked (enabled)
export function useBulkSelectColumns(
  baseColumns,
  { enabled, allVisibleSelected, onToggleAllVisible, ariaLabel, disabled },
) {
  if (!enabled) return baseColumns;

  const checkbox = (
    <RowCheckbox
      checked={allVisibleSelected}
      onCheckedChange={onToggleAllVisible}
      ariaLabel={ariaLabel}
      disabled={disabled}
    />
  );
  return [{ id: "bulk", label: "Select", header: checkbox }, ...baseColumns];
}
