import type { GrowthPageFilterActionsProps } from "@/features/growth-and-analytics/types/components";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";

/** Page header actions in one row: account picker, then (when data is live) refetch and the date filter. */
export function GrowthPageFilterActions({
  accountSelect,
  showFilters,
  filtersTitle,
  leading,
  dateFilterProps,
}: GrowthPageFilterActionsProps) {
  return (
    <div className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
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
