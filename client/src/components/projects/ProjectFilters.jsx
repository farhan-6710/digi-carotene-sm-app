import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";

// The search and the status filter above every list of projects
export function ProjectFilters({
  searchQuery,
  onSearchQueryChange,
  status,
  onStatusChange,
  statusOptions,
  disabled,
}) {
  return (
    <TableFilters
      activeCount={status === "active" ? 0 : 1}
      onClear={() => onStatusChange("active")}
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
        defaultValue="active"
        disabled={disabled}
      />
    </TableFilters>
  );
}
