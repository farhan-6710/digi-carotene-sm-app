import { useId, useLayoutEffect, useRef } from "react";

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
import { TABLE_PAGE_SIZE } from "@/constants/shared/tablePagination";
import { keepInPlace } from "@/utils/shared/keepInPlace";

// The page numbers to show: the first, the last and those around the open page, with "ellipsis" for the ones between
function getPageNumbers(page, pageCount) {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const items = [1];

  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);

  if (start > 2) items.push("ellipsis");
  for (let value = start; value <= end; value += 1) {
    items.push(value);
  }
  if (end < pageCount - 1) items.push("ellipsis");

  items.push(pageCount);
  return items;
}

// The page numbers below a table or a list. They stay under the pointer when the next page is longer or shorter.
// On a phone they are one text, "2 of 9", since many numbers do not fit.
// total: the number of all rows. With it, "31 - 60 of 264" stands on the left
export function TablePagination({ page, pageCount, onPageChange, total, pageSize = TABLE_PAGE_SIZE }) {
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
    <div ref={pagerRef} className="flex items-center gap-4">
      {total ? (
        <p className="text-xs text-muted-foreground tabular-nums max-sm:hidden">
          {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, total)} of {total}
        </p>
      ) : null}
      <Pagination className="ml-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              aria-disabled={page <= 1}
              onClick={(event) => {
                event.preventDefault();
                if (page > 1) openPage(page - 1);
              }}
            />
          </PaginationItem>

          <PaginationItem className="px-2 text-xs text-muted-foreground tabular-nums sm:hidden">
            {page} of {pageCount}
          </PaginationItem>
          {getPageNumbers(page, pageCount).map((item, index) =>
            item === "ellipsis" ? (
              <PaginationItem key={`ellipsis-${index}`} className="hidden sm:block">
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={item} className="hidden sm:block">
                <PaginationLink
                  href="#"
                  isActive={item === page}
                  className={item === page ? "isolate text-primary-foreground" : "text-muted-foreground"}
                  onClick={(event) => {
                    event.preventDefault();
                    openPage(item);
                  }}
                >
                  {item === page ? <SlidingTabIndicator id={indicatorId} className="-inset-px raised-primary" /> : null}
                  {item}
                </PaginationLink>
              </PaginationItem>
            ),
          )}

          <PaginationItem>
            <PaginationNext
              href="#"
              aria-disabled={page >= pageCount}
              onClick={(event) => {
                event.preventDefault();
                if (page < pageCount) openPage(page + 1);
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
