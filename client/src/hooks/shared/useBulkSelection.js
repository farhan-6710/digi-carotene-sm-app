import { useState } from "react";

// The rows that are ticked. allVisibleIds: the rows of the filtered list. A row that leaves the list, after a filter or a
// delete, is no longer ticked
export function useBulkSelection(allVisibleIds) {
  const [tickedIds, setTickedIds] = useState([]);

  const visibleIds = new Set(allVisibleIds);
  const selectedIds = tickedIds.filter((id) => visibleIds.has(id));
  const allVisibleSelected = allVisibleIds.length > 0 && selectedIds.length === allVisibleIds.length;

  return {
    selectedIds,
    allVisibleSelected,
    isSelected: (id) => selectedIds.includes(id),
    toggle: (id) =>
      setTickedIds((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id])),
    toggleAllVisible: () => setTickedIds(allVisibleSelected ? [] : allVisibleIds),
    clear: () => setTickedIds([]),
  };
}
