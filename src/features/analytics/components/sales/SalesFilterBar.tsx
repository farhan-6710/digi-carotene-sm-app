import type { SalesFilterBarProps } from "@/features/analytics/types/salesComponents";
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
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-2xl">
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
