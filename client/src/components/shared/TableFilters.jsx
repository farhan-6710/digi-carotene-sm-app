import { Children, useState } from "react";
import { ListFilter } from "lucide-react";

import { FilterCount } from "@/components/shared/FilterCount";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const ICON_SIZES = { sm: "icon-sm", default: "icon" };

// The search and one Filter button above a list. The filters inside (children) open in a popover, on a phone in a
// sheet, and work at once. On a phone the button is only the icon, so it fits next to the search. activeCount: how many of them differ from their default.
// size: "default" next to a ViewSwitch
export function TableFilters({ search, activeCount = 0, size = "sm", children }) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const hasFilters = Children.toArray(children).length > 0;
  const buttonClass = activeCount > 0 && "border-primary/50 bg-primary/5";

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
                {activeCount > 0 ? <FilterCount count={activeCount} /> : null}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="*:w-full *:max-w-none">
              {children}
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
            {activeCount > 0 ? <FilterCount count={activeCount} /> : null}
          </Button>
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetContent side="bottom">
              <SheetHeader>
                <SheetTitle>Filter</SheetTitle>
                <SheetDescription className="sr-only">The list changes at once.</SheetDescription>
              </SheetHeader>
              <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-card *:w-full *:max-w-none">
                {children}
              </div>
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
