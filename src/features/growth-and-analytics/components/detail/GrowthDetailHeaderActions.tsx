import type { GrowthDetailHeaderActionsProps } from "@/features/growth-and-analytics/types/detailComponents";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";

/** Detail page header: back link and pager on the left, the date filter (with optional buttons) on the right. */
export function GrowthDetailHeaderActions({
  backButton,
  pager,
  leading,
  dateFilterProps,
}: GrowthDetailHeaderActionsProps) {
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        {backButton}
        {pager}
      </div>
      <ListingFiltersChrome
        title="Date filters"
        activeCount={1}
        className="w-full sm:w-auto"
        leading={leading}
      >
        <DateFiltersTwo {...dateFilterProps} />
      </ListingFiltersChrome>
    </div>
  );
}
