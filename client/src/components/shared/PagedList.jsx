import { AnimatePresence } from "framer-motion";

import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { TablePagination } from "@/components/shared/TablePagination";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { cn } from "@/lib/utils";

// A list with page numbers below it, when it has more than one page.
// A row that is an `m.li` can move in and out when it is added or done. Another page comes in softly.
// isInset: the list stands inside the padding of a card, so the page numbers need none.
// resetKey: the search or the filter of the list. When it changes, the list is back on page 1
export function PagedList({ rows, renderRow, resetKey, pageSize, isInset = false, className = "divide-y" }) {
  const { page, pageCount, setPage, start, end } = useTablePagination({ total: rows.length, resetKey, pageSize });

  return (
    <>
      <FadeInOnChange as="ul" tab={page} className={className}>
        <AnimatePresence key={`${resetKey}-${page}`} initial={false}>
          {rows.slice(start, end).map(renderRow)}
        </AnimatePresence>
      </FadeInOnChange>
      {pageCount > 1 ? (
        <div className={cn("border-t py-2", isInset ? "pb-0" : "px-card")}>
          <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} total={rows.length} pageSize={pageSize} />
        </div>
      ) : null}
    </>
  );
}
