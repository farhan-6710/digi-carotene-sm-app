import { CampaignsTableRow } from "@/components/results/campaigns/CampaignsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import {
  ALL,
  CAMPAIGN_RESULT_OPTIONS,
  CAMPAIGN_STATUS_OPTIONS,
  CAMPAIGNS_TABLE_GRID_CLASS,
} from "@/constants/results/campaigns/campaignTables";
import { filterCampaigns } from "@/utils/results/campaigns/campaignRows";

// The campaigns of one ad account: what each cost, what it brought and how it does against its benchmark.
// contentOf: see DataTable
export function CampaignsTable({ campaigns, filters, adAccountId, isGoogle, currencyCode, contentOf, isLoading }) {
  const { search, status, result } = filters;
  const shown = filterCampaigns(campaigns, filters);

  return (
    <DataTable
      title="Campaigns"
      description="Active campaigns come first, then those that cost the most."
      count={isLoading ? undefined : shown.length}
      gridClass={CAMPAIGNS_TABLE_GRID_CLASS}
      columns={[
        { label: "Campaign" },
        { label: "Status" },
        { label: "Spend", align: "right" },
        { label: "Conversions", align: "right" },
        { label: "Key metric", align: "right", title: "The number that matters most for this kind of campaign" },
        { label: "Performance", title: "How far the key metric is from the benchmark, or from a usual day" },
      ]}
      toolbar={
        <TableFilters
          activeCount={(status !== ALL ? 1 : 0) + (result !== ALL ? 1 : 0)}
          onClear={filters.clearFilters}
          search={<TableSearchInput value={search} onChange={filters.setSearch} placeholder="Search campaigns" />}
        >
          <FilterSelect
            label="Status"
            value={status}
            options={CAMPAIGN_STATUS_OPTIONS}
            onChange={filters.setStatus}
            defaultValue={ALL}
          />
          <FilterSelect
            label="Performance"
            value={result}
            options={CAMPAIGN_RESULT_OPTIONS}
            onChange={filters.setResult}
            defaultValue={ALL}
          />
        </TableFilters>
      }
      isLoading={isLoading}
      contentOf={contentOf}
      isEmpty={shown.length === 0}
      emptyPicture={campaigns.length > 0 ? "nothing-found" : "no-results"}
      emptyMessage={
        campaigns.length > 0
          ? "No campaign fits. Change the search or the filter."
          : "No campaign ran in this period. Choose another period."
      }
    >
      {shown.map((campaign) => (
        <CampaignsTableRow
          key={campaign.id}
          campaign={campaign}
          adAccountId={adAccountId}
          isGoogle={isGoogle}
          currencyCode={currencyCode}
        />
      ))}
    </DataTable>
  );
}
