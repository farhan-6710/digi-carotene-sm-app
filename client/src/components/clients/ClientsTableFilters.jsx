import { FilterField } from "@/components/shared/FilterField";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { Switch } from "@/components/ui/switch";
import { CLIENT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";
import { FILTER_ON_CLASS } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// The search, status and renewal filters above the list of clients
export function ClientsTableFilters({
  isLoading,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  renewalOnly,
  onRenewalOnlyChange,
  onClear,
}) {
  return (
    <TableFilters
      activeCount={(statusFilter !== "active" ? 1 : 0) + (renewalOnly ? 1 : 0)}
      onClear={onClear}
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
        options={CLIENT_STATUS_FILTER_OPTIONS}
        defaultValue="active"
        disabled={isLoading}
      />
      <FilterField label="Renewal due" onClear={renewalOnly ? () => onRenewalOnlyChange(false) : undefined}>
        <label
          className={cn(
            "flex h-9 cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-card px-2.5 hover:bg-accent",
            renewalOnly && FILTER_ON_CLASS,
          )}
        >
          <span className="truncate">Late or in the next 30 days</span>
          <Switch
            aria-label="Renewal due"
            checked={renewalOnly}
            onCheckedChange={onRenewalOnlyChange}
            disabled={isLoading}
          />
        </label>
      </FilterField>
    </TableFilters>
  );
}
