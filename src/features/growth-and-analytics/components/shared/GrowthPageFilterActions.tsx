import type { GrowthPageFilterActionsProps } from "@/features/growth-and-analytics/types/components";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";

/** Page header actions: account picker, then (when data is live) the filter bar with its buttons and date filter. */
export function GrowthPageFilterActions({
  accountSelect,
  showFilters,
  filtersTitle,
  leading,
  dateFilterProps,
}: GrowthPageFilterActionsProps) {
  return (
    <div className="flex w-full flex-col items-stretch gap-2 sm:items-end">
      {accountSelect}
      {showFilters ? (
        <ListingFiltersChrome
          title={filtersTitle}
          activeCount={1}
          className="w-full sm:w-auto"
          leading={leading}
        >
          <DateFiltersTwo {...dateFilterProps} />
        </ListingFiltersChrome>
      ) : null}
    </div>
  );
}
