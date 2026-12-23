import { ShootBookingStatusFilter } from "@/components/shoot-bookings/ShootBookingStatusFilter";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";

// Search and status filter above the shoots in the client portal. filters: from useShootBookingFilters
export function ShootBookingsFilters({ filters, isLoading }) {
  return (
    <TableFilters
      activeCount={filters.status === "all" ? 0 : 1}
      search={
        <TableSearchInput
          value={filters.searchQuery}
          onChange={filters.setSearchQuery}
          placeholder="Search shoots"
          disabled={isLoading}
        />
      }
    >
      <ShootBookingStatusFilter value={filters.status} onChange={filters.setStatus} disabled={isLoading} />
    </TableFilters>
  );
}
