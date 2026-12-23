import { useId, useLayoutEffect, useMemo, useRef } from "react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { keepInPlace } from "@/utils/shared/keepInPlace";
import { buildPaginationItems } from "@/utils/shared/tablePaginationUtils";

// The page numbers below a table or a list. They stay under the pointer when the next page is longer or shorter.
// On a phone they are one text, "2 of 9", since many numbers do not fit
export function TablePagination({
  page,
  pageCount,
  onPageChange,
}) {
  const items = useMemo(
    () => buildPaginationItems(page, pageCount),
    [page, pageCount],
  );

  const indicatorId = useId();
  const pagerRef = useRef(null);
  const oldTopRef = useRef(null);

  const openPage = (nextPage) => {
    oldTopRef.current = pagerRef.current.getBoundingClientRect().top;
    onPageChange(nextPage);
  };

  useLayoutEffect(() => {
    if (oldTopRef.current === null) return;
    keepInPlace(pagerRef.current, oldTopRef.current);
    oldTopRef.current = null;
  }, [page]);

  if (pageCount <= 1) return null;

  return (
    <Pagination ref={pagerRef} className="justify-end">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href="#"
            aria-disabled={page <= 1}
            className={page <= 1 ? "pointer-events-none opacity-50" : undefined}
            onClick={(event) => {
              event.preventDefault();
              if (page > 1) openPage(page - 1);
            }}
          />
        </PaginationItem>

        <PaginationItem className="px-2 tabular-nums sm:hidden">
          {page} of {pageCount}
        </PaginationItem>
        {items.map((item, index) =>
          item === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${index}`} className="hidden sm:block">
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item} className="hidden sm:block">
              <PaginationLink
                href="#"
                isActive={item === page}
                className={item === page ? "relative isolate" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  openPage(item);
                }}
              >
                {item === page ? <SlidingTabIndicator id={indicatorId} className="border border-border bg-card" /> : null}
                {item}
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <PaginationNext
            href="#"
            aria-disabled={page >= pageCount}
            className={
              page >= pageCount ? "pointer-events-none opacity-50" : undefined
            }
            onClick={(event) => {
              event.preventDefault();
              if (page < pageCount) openPage(page + 1);
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
