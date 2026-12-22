import { useMemo } from "react";

import { RowCheckbox } from "@/components/shared/RowCheckbox";

/** Prepends the "select all" checkbox column to a table when bulk delete is on. */
export function useBulkSelectColumns(
  baseColumns,
  { enabled, allVisibleSelected, onToggleAllVisible, ariaLabel, disabled },
) {
  return useMemo(() => {
    if (!enabled || !onToggleAllVisible) {
      return baseColumns;
    }
    return [
      {
        id: "bulk",
        label: "Select",
        header: (
          <RowCheckbox
            checked={allVisibleSelected}
            onCheckedChange={onToggleAllVisible}
            ariaLabel={ariaLabel}
            disabled={disabled}
          />
        ),
      },
      ...baseColumns,
    ];
  }, [allVisibleSelected, ariaLabel, baseColumns, disabled, enabled, onToggleAllVisible]);
}
