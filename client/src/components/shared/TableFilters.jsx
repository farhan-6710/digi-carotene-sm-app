import { Children, useState } from "react";
import { ListFilter } from "lucide-react";

import { FilterCount } from "@/components/shared/FilterCount";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { FILTER_ON_CLASS } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

const ICON_SIZES = { sm: "icon-sm", default: "icon" };
const HEADER_CLASS = "flex items-center gap-controls";
const FILTERS_CLASS = "flex min-h-0 flex-1 flex-col gap-controls overflow-y-auto p-card *:shrink-0";

// The search and one Filter button above a list. The filters inside (children) open in a popover, on a phone in a
// sheet, and work at once. On a phone the button is only the icon, so it fits next to the search.
// activeCount: how many of them differ from their default. onClear: sets them all back.
// size: "default" next to a ViewSwitch
export function TableFilters({ search, activeCount = 0, onClear, size = "sm", children }) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const hasFilters = Children.toArray(children).length > 0;
  const buttonClass = activeCount > 0 && FILTER_ON_CLASS;
  const count = activeCount > 0 ? <FilterCount count={activeCount} /> : null;

  const clearAll = (event) => {
    // The button goes away, so the popup takes the focus and the keyboard stays inside
    event.currentTarget.closest('[role="dialog"]')?.focus();
    onClear();
  };
  const clearButton =
    activeCount > 0 ? (
      <Button type="button" variant="link" size="inline" className="ml-auto" onClick={clearAll}>
        Clear all
      </Button>
    ) : null;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-controls sm:flex-none">
      {search}

      {hasFilters ? (
        <>
          <Popover>
            <PopoverTrigger asChild>
              <Button type="button" variant="outline" size={size} className={cn("hidden md:inline-flex", buttonClass)}>
                <ListFilter aria-hidden="true" />
                Filter
                {count}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              collisionPadding={8}
              aria-label="Filters"
              className="max-h-(--radix-popover-content-available-height) w-[20rem] gap-0 p-0"
            >
              <div className={cn(HEADER_CLASS, "border-b px-card py-3")}>
                <h2 className="section-title">Filters</h2>
                {count}
                {clearButton}
              </div>
              <div className={FILTERS_CLASS}>{children}</div>
            </PopoverContent>
          </Popover>

          <Button
            type="button"
            variant="outline"
            size={activeCount > 0 ? size : ICON_SIZES[size]}
            aria-label={activeCount > 0 ? `Filter, ${activeCount} chosen` : "Filter"}
            className={cn("md:hidden", buttonClass)}
            onClick={() => setIsSheetOpen(true)}
          >
            <ListFilter aria-hidden="true" />
            {count}
          </Button>
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetContent side="bottom">
              <SheetHeader>
                <div className={HEADER_CLASS}>
                  <SheetTitle>Filters</SheetTitle>
                  {count}
                  {clearButton}
                </div>
                <SheetDescription className="sr-only">The list changes at once.</SheetDescription>
              </SheetHeader>
              <div className={FILTERS_CLASS}>{children}</div>
              <SheetFooter>
                <Button type="button" onClick={() => setIsSheetOpen(false)}>
                  Done
                </Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </>
      ) : null}
    </div>
  );
}
