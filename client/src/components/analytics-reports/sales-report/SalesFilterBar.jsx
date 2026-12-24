import { MultiSelect } from "@/components/shared/MultiSelect";
import { TableFilters } from "@/components/shared/TableFilters";

// The Filter button of the sales numbers, next to the period: the owner, for managers and admins, and the source
export function SalesFilterBar({
  ownerIds,
  sources,
  canViewTeam,
  ownerOptions,
  sourceOptions,
  onOwnerIdsChange,
  onSourcesChange,
}) {
  return (
    <TableFilters activeCount={ownerIds.length + sources.length} size="default">
      {canViewTeam ? (
        <MultiSelect
          id="sales-owner-filter"
          label="Owner"
          value={ownerIds}
          onChange={onOwnerIdsChange}
          options={ownerOptions}
          placeholder="All owners"
        />
      ) : null}
      <MultiSelect
        id="sales-source-filter"
        label="Source"
        value={sources}
        onChange={onSourcesChange}
        options={sourceOptions}
        placeholder="All sources"
      />
    </TableFilters>
  );
}
