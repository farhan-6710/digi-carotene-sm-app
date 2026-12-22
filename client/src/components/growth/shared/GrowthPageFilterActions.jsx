import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";

/** Page header actions in one row: account picker, then (when data is live) refetch and the date filter. */
export function GrowthPageFilterActions({
  accountSelect,
  showFilters,
  filtersTitle,
  leading,
  dateFilterProps,
}) {
  return (
    <div className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
      {accountSelect}
      {showFilters ? (
        <TableFilters
          title={filtersTitle}
          activeCount={1}
          className="w-full sm:w-auto sm:flex-wrap sm:justify-end"
          leading={leading}
        >
          <DateFilters {...dateFilterProps} />
        </TableFilters>
      ) : null}
    </div>
  );
}
