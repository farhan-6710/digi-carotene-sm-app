import { ShootBookingStatusFilter } from "@/components/shoot-bookings/ShootBookingStatusFilter";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";

// Search and status filter above the list of shoots. filters: from useShootBookingFilters
export function ShootBookingsFilters({ filters, searchPlaceholder, isLoading }) {
  return (
    <TableFilters
      title="Shoot filters"
      activeCount={filters.status === "all" ? 0 : 1}
      search={
        <TableSearchInput
          value={filters.searchQuery}
          onChange={filters.setSearchQuery}
          placeholder={searchPlaceholder}
          disabled={isLoading}
        />
      }
    >
      <ShootBookingStatusFilter value={filters.status} onChange={filters.setStatus} disabled={isLoading} />
    </TableFilters>
  );
}
