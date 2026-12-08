import type { SalesFilterBarProps } from "@/features/crm/types/salesComponents";
import { MultiSelect } from "@/shared/components/MultiSelect";

/** Owner (managers/admins only) + Source filters. The period comes from the page picker. */
export function SalesFilterBar({
  ownerIds,
  sources,
  canViewTeam,
  ownerOptions,
  sourceOptions,
  onOwnerIdsChange,
  onSourcesChange,
}: SalesFilterBarProps) {
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:w-auto sm:grid-cols-[repeat(2,minmax(12rem,16rem))]">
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
    </div>
  );
}
