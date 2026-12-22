import { Children, isValidElement, useMemo } from "react";

import { useDirectoryPagination } from "@/shared/hooks/useDirectoryPagination";

/** Splits table rows into the current page (30 per page by default). */
export function useDirectoryTableRows(children, paginationEnabled) {
  const childArray = useMemo(() => Children.toArray(children), [children]);

  const resetKey = useMemo(
    () =>
      childArray
        .map((child) => (isValidElement(child) ? String(child.key ?? "") : ""))
        .join("\0"),
    [childArray],
  );

  const { page, pageCount, setPage, start, end, showPagination } = useDirectoryPagination({
    total: childArray.length,
    resetKey,
    enabled: paginationEnabled,
  });

  const visibleChildren = paginationEnabled ? childArray.slice(start, end) : childArray;

  return { visibleChildren, page, pageCount, setPage, showPagination };
}
