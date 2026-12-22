import { Children, isValidElement, useMemo } from "react";

import { useTablePagination } from "@/hooks/shared/useTablePagination";

/** Splits table rows into the current page (30 per page by default). */
export function useDataTableRows(children, paginationEnabled) {
  const childArray = useMemo(() => Children.toArray(children), [children]);

  const resetKey = useMemo(
    () =>
      childArray
        .map((child) => (isValidElement(child) ? String(child.key ?? "") : ""))
        .join("\0"),
    [childArray],
  );

  const { page, pageCount, setPage, start, end, showPagination } = useTablePagination({
    total: childArray.length,
    resetKey,
    enabled: paginationEnabled,
  });

  const visibleChildren = paginationEnabled ? childArray.slice(start, end) : childArray;

  return { visibleChildren, page, pageCount, setPage, showPagination };
}
