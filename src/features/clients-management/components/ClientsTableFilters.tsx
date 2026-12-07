import { ClientsRenewalFilter } from "@/features/clients-management/components/ClientsRenewalFilter";
import type { ClientsTableFiltersProps } from "@/features/clients-management/types/components";
import { ActiveStatusFilter } from "@/shared/components/ActiveStatusFilter";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";
import { ACTIVE_STATUS_FILTER_OPTIONS } from "@/shared/constants/activeStatusFilter";

export function ClientsTableFilters({
  isLoading,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  renewalOnly,
  onRenewalOnlyChange,
  bulkBar,
}: ClientsTableFiltersProps) {
  return (
    <ListingFiltersChrome
      title="Client filters"
      activeCount={(statusFilter !== "active" ? 1 : 0) + (renewalOnly ? 1 : 0)}
      leading={bulkBar}
      search={
        <ListingSearchInput
          value={searchQuery}
          onChange={onSearchQueryChange}
          placeholder="Search clients"
          disabled={isLoading}
        />
      }
    >
      <ActiveStatusFilter
        value={statusFilter}
        onChange={(value) =>
          onStatusFilterChange(value as typeof statusFilter)
        }
        options={ACTIVE_STATUS_FILTER_OPTIONS}
        disabled={isLoading}
        placeholder="Filter clients"
      />
      <ClientsRenewalFilter
        checked={renewalOnly}
        onCheckedChange={onRenewalOnlyChange}
        disabled={isLoading}
      />
    </ListingFiltersChrome>
  );
}
