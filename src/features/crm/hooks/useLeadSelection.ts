import { useCallback, useMemo, useState } from "react";

/**
 * Bulk selection for the leads list. The header checkbox selects the rendered page;
 * "Select all N matching" selects every filtered lead. Ids that leave the filter drop out.
 */
export function useLeadSelection(matchingIds: string[], renderedIds: string[]) {
  const [picked, setPicked] = useState<string[]>([]);
  const matchingSet = useMemo(() => new Set(matchingIds), [matchingIds]);
  const selectedIds = useMemo(() => picked.filter((id) => matchingSet.has(id)), [picked, matchingSet]);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const allRenderedSelected =
    renderedIds.length > 0 && renderedIds.every((id) => selectedSet.has(id));

  const toggle = useCallback((id: string) => {
    setPicked((current) =>
      current.includes(id) ? current.filter((row) => row !== id) : [...current, id],
    );
  }, []);

  const toggleRendered = useCallback(() => {
    setPicked(allRenderedSelected ? [] : renderedIds);
  }, [allRenderedSelected, renderedIds]);

  return {
    selectedIds,
    selectedSet,
    allRenderedSelected,
    allMatchingSelected: matchingIds.length > 0 && selectedIds.length === matchingIds.length,
    toggle,
    toggleRendered,
    selectAllMatching: () => setPicked(matchingIds),
    clear: () => setPicked([]),
  };
}
