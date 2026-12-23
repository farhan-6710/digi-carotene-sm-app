import { AnimatePresence } from "framer-motion";

import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { TablePagination } from "@/components/shared/TablePagination";
import { useTablePagination } from "@/hooks/shared/useTablePagination";

// A list with page numbers below it, when it has more than one page. as: "ol" for a numbered list.
// A row that is an `m.li` can move in and out when it is added or done. Another page comes in softly.
// resetKey: the search or the filter of the list. When it changes, the list is back on page 1
export function PagedList({ rows, renderRow, resetKey, pageSize, as: List = "ul", className = "divide-y" }) {
  const { page, pageCount, setPage, start, end } = useTablePagination({ total: rows.length, resetKey, pageSize });

  return (
    <>
      <TabFadeIn as={List} tab={page} className={className}>
        <AnimatePresence key={`${resetKey}-${page}`} initial={false}>
          {rows.slice(start, end).map(renderRow)}
        </AnimatePresence>
      </TabFadeIn>
      {pageCount > 1 ? (
        <div className="border-t px-4 py-2.5 sm:px-5">
          <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </div>
      ) : null}
    </>
  );
}
