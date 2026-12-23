import { useMemo, useState } from "react";

// Which leads of the list are selected. The header checkbox takes the page, "Select all" every matching lead.
// A lead that no longer matches the filters is not selected any more
export function useLeadSelection(matchingLeads, pageLeads) {
  const [pickedIds, setPickedIds] = useState([]);

  const selectedLeads = useMemo(() => {
    const picked = new Set(pickedIds);
    return matchingLeads.filter((lead) => picked.has(lead.id));
  }, [matchingLeads, pickedIds]);
  const selectedIds = useMemo(() => new Set(selectedLeads.map((lead) => lead.id)), [selectedLeads]);
  const isPageSelected = pageLeads.length > 0 && pageLeads.every((lead) => selectedIds.has(lead.id));

  return {
    selectedLeads,
    selectedIds,
    isPageSelected,
    toggleLead: (id) =>
      setPickedIds((ids) => (ids.includes(id) ? ids.filter((pickedId) => pickedId !== id) : [...ids, id])),
    togglePage: () => setPickedIds(isPageSelected ? [] : pageLeads.map((lead) => lead.id)),
    selectAll: () => setPickedIds(matchingLeads.map((lead) => lead.id)),
    clear: () => setPickedIds([]),
  };
}
