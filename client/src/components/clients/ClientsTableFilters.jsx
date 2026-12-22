import { ClientsRenewalFilter } from "@/components/clients/ClientsRenewalFilter";
import { ActiveStatusFilter } from "@/components/shared/ActiveStatusFilter";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { ACTIVE_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";

export function ClientsTableFilters({
  isLoading,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  renewalOnly,
  onRenewalOnlyChange,
  bulkBar,
}) {
  return (
    <TableFilters
      title="Client filters"
      activeCount={(statusFilter !== "active" ? 1 : 0) + (renewalOnly ? 1 : 0)}
      leading={bulkBar}
      search={
        <TableSearchInput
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
          onStatusFilterChange(value)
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
    </TableFilters>
  );
}
