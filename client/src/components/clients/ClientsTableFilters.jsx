import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { Switch } from "@/components/ui/switch";
import { ACTIVE_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";

// The search, status and renewal filters above the list of clients
export function ClientsTableFilters({
  isLoading,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  renewalOnly,
  onRenewalOnlyChange,
}) {
  return (
    <TableFilters
      activeCount={(statusFilter !== "active" ? 1 : 0) + (renewalOnly ? 1 : 0)}
      search={
        <TableSearchInput
          value={searchQuery}
          onChange={onSearchQueryChange}
          placeholder="Search clients"
          disabled={isLoading}
        />
      }
    >
      <FilterSelect
        label="Status"
        value={statusFilter}
        onChange={onStatusFilterChange}
        options={ACTIVE_STATUS_FILTER_OPTIONS}
        isActive={statusFilter !== "active"}
        disabled={isLoading}
      />
      <label className="flex min-h-10 cursor-pointer items-center gap-2">
        <Switch checked={renewalOnly} onCheckedChange={onRenewalOnlyChange} disabled={isLoading} />
        <span>
          Renewal due
          <span className="block text-xs text-muted-foreground">Late or in the next 30 days</span>
        </span>
      </label>
    </TableFilters>
  );
}
