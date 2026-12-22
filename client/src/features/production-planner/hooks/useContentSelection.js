import { useCallback, useMemo, useState } from "react";

import { canMoveContentToPosts } from "@/features/production-planner/utils/moveContentsToPostsUtils";

/** Which movable contents are ticked. Ids that stop being movable drop out. */
export function useContentSelection(contents) {
  const [ticked, setTicked] = useState([]);
  const eligibleIds = useMemo(() => contents.filter(canMoveContentToPosts).map((item) => item.id), [contents]);
  const selectedIds = useMemo(() => ticked.filter((id) => eligibleIds.includes(id)), [eligibleIds, ticked]);

  const toggleContentSelected = useCallback((contentId) => {
    setTicked((current) =>
      current.includes(contentId) ? current.filter((id) => id !== contentId) : [...current, contentId],
    );
  }, []);

  const toggleSelectAllEligible = useCallback(() => {
    setTicked((current) => {
      const active = current.filter((id) => eligibleIds.includes(id));
      return active.length === eligibleIds.length ? [] : eligibleIds;
    });
  }, [eligibleIds]);

  return {
    selectedIds,
    eligibleCount: eligibleIds.length,
    allEligibleSelected: eligibleIds.length > 0 && selectedIds.length === eligibleIds.length,
    toggleContentSelected,
    toggleSelectAllEligible,
    clearSelection: useCallback(() => setTicked([]), []),
  };
}
