import { Children, useState } from "react";
import { ListFilter } from "lucide-react";

import { MobileFilters } from "@/components/shared/MobileFilters";
import { MoreFilters } from "@/components/shared/MoreFilters";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SHEET_FILTER_THRESHOLD } from "@/constants/shared/filterControls";

/**
 * Search stays outside the sheet so typing shows live results.
 * Other filters stay inline when there are ≤2; above that, mobile uses
 * a Filters button → MobileFilters. Desktop (`md+`) always inline.
 */
export function TableFilters({
  children,
  search,
  activeCount = 0,
  filterCount: filterCountProp,
  title = "Filters",
  description,
  className,
  leading,
  footer,
  more,
  moreActiveCount = 0,
}) {
  const [open, setOpen] = useState(false);
  const filterCount =
    filterCountProp ?? Children.toArray(children).filter(Boolean).length;
  const useSheet = filterCount > SHEET_FILTER_THRESHOLD;

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center",
        className,
      )}
    >
      {leading}
      {search}

      {filterCount === 0 ? null : useSheet ? (
        <>
          <div className="hidden min-w-0 flex-wrap items-center gap-2 md:flex">
            {children}
            {more ? <MoreFilters activeCount={moreActiveCount}>{more}</MoreFilters> : null}
          </div>

          <div className="md:hidden">
            <Button
              type="button"
              variant="outline"
              className="w-full rounded-full sm:w-auto"
              onClick={() => setOpen(true)}
            >
              <ListFilter className="size-4" />
              Filters
              {activeCount > 0 ? (
                <span className="ml-1 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">
                  {activeCount}
                </span>
              ) : null}
            </Button>
            <MobileFilters
              open={open}
              onOpenChange={setOpen}
              title={title}
              description={description}
              footer={footer}
            >
              {children}
              {more}
            </MobileFilters>
          </div>
        </>
      ) : (
        <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
      )}
    </div>
  );
}
