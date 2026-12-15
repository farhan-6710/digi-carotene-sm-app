import { ListFilter } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import type { ListingMoreFiltersProps } from "@/shared/types/filterControls";
import { Button } from "@/shared/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";

/** Desktop "Filters" button for the less used filters; the count shows how many of them are set. */
export function ListingMoreFilters({ children, activeCount }: ListingMoreFiltersProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn("h-8 rounded-lg text-xs", activeCount > 0 && "border-primary bg-primary/10 text-primary")}
        >
          <ListFilter aria-hidden="true" />
          Filters
          {activeCount > 0 ? <span className="tabular-nums">· {activeCount}</span> : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 gap-2 p-3 [&_button]:w-full">
        {children}
      </PopoverContent>
    </Popover>
  );
}
