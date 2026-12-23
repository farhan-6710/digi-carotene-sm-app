import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { PROJECT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";

// The search and the status filter above every list of projects
export function ProjectFilters({
  searchQuery,
  onSearchQueryChange,
  status,
  onStatusChange,
  statusOptions = PROJECT_STATUS_FILTER_OPTIONS,
  disabled,
}) {
  const isFiltered = status !== "active";

  return (
    <TableFilters
      activeCount={isFiltered ? 1 : 0}
      search={
        <TableSearchInput
          value={searchQuery}
          onChange={onSearchQueryChange}
          placeholder="Search projects"
          disabled={disabled}
        />
      }
    >
      <FilterSelect
        label="Status"
        value={status}
        onChange={onStatusChange}
        options={statusOptions}
        isActive={isFiltered}
        disabled={disabled}
      />
    </TableFilters>
  );
}
