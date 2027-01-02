import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { shootBookingStatusFilterOptions } from "@/constants/shoot-bookings/shootBookings";

// Search and status filter above the shoots in the client portal
export function ShootsFilters({ isLoading, status, onStatusChange, searchQuery, onSearchQueryChange }) {
  return (
    <TableFilters
      activeCount={status === "all" ? 0 : 1}
      onClear={() => onStatusChange("all")}
      search={
        <TableSearchInput
          value={searchQuery}
          onChange={onSearchQueryChange}
          placeholder="Search shoots"
          disabled={isLoading}
        />
      }
    >
      <FilterSelect
        label="Status"
        value={status}
        onChange={onStatusChange}
        options={shootBookingStatusFilterOptions}
        defaultValue="all"
        disabled={isLoading}
      />
    </TableFilters>
  );
}
