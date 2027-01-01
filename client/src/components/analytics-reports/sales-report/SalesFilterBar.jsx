import { MultiSelect } from "@/components/shared/MultiSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { useSalesReportFilters } from "@/hooks/analytics-reports/sales-report/useSalesReportFilters";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";

// The Filter button of the sales numbers, next to the period: the owner, for managers and admins, and the source
export function SalesFilterBar() {
  const { filters, canViewTeam, setOwnerIds, setSources, clearFilters } = useSalesReportFilters();
  const { picklistOptions } = useCrmSettings();
  const { ownerOptions } = useCrmMembers();
  const { ownerIds, sources } = filters;

  // Without access to the team the owner is always the user, which is no filter
  const activeCount = (canViewTeam ? ownerIds.length : 0) + sources.length;

  return (
    <TableFilters activeCount={activeCount} onClear={clearFilters} size="default">
      {canViewTeam ? (
        <MultiSelect
          isFilter
          id="sales-owner-filter"
          label="Owner"
          value={ownerIds}
          onChange={setOwnerIds}
          options={ownerOptions}
          placeholder="All owners"
        />
      ) : null}
      <MultiSelect
        isFilter
        id="sales-source-filter"
        label="Source"
        value={sources}
        onChange={setSources}
        options={picklistOptions("source").map((item) => ({ value: item.key, label: item.label }))}
        placeholder="All sources"
      />
    </TableFilters>
  );
}
