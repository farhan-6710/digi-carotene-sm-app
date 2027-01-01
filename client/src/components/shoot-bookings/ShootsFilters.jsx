import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { shootBookingStatusFilterOptions } from "@/constants/shoot-bookings/shootBookings";

// Search and status filter above the shoots in the client portal. filters: from useShootFilters
export function ShootsFilters({ filters, isLoading }) {
  return (
    <TableFilters
      activeCount={filters.status === "all" ? 0 : 1}
      onClear={() => filters.setStatus("all")}
      search={
        <TableSearchInput
          value={filters.searchQuery}
          onChange={filters.setSearchQuery}
          placeholder="Search shoots"
          disabled={isLoading}
        />
      }
    >
      <FilterSelect
        label="Status"
        value={filters.status}
        onChange={filters.setStatus}
        options={shootBookingStatusFilterOptions}
        defaultValue="all"
        disabled={isLoading}
      />
    </TableFilters>
  );
}
