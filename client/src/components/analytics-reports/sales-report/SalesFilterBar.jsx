import { MultiSelect } from "@/components/shared/MultiSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { useSalesReportFilters } from "@/hooks/analytics-reports/sales-report/useSalesReportFilters";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";

// The Filter button of the sales numbers, next to the period: the owner, for managers and admins, and the source
export function SalesFilterBar() {
  const { filters, canViewTeam, setOwnerIds, setSources } = useSalesReportFilters();
  const { picklistOptions } = useCrmSettings();
  const { ownerOptions } = useCrmMembers();
  const { ownerIds, sources } = filters;

  return (
    <TableFilters activeCount={ownerIds.length + sources.length} size="default">
      {canViewTeam ? (
        <MultiSelect
          id="sales-owner-filter"
          label="Owner"
          value={ownerIds}
          onChange={setOwnerIds}
          options={ownerOptions}
          placeholder="All owners"
        />
      ) : null}
      <MultiSelect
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
