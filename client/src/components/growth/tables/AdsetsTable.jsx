import { AdStatusLabel } from "@/components/growth/shared/AdStatusLabel";
import { MetricsTable } from "@/components/growth/tables/MetricsTable";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { formatAdMetric } from "@/utils/growth/campaigns/dailyMetricsUtils";

// The ad sets of one campaign. A click opens one. itemLabel: what Meta or Google calls them, { singular, plural }
export function AdsetsTable({ view, adAccountId, columnChoice, itemLabel }) {
  const { buildAdsetDetailPath } = useGrowthPaths();

  return (
    <MetricsTable
      title={itemLabel.plural}
      description="See where the money of this campaign went. What cost the most comes first."
      leadingColumns={[{ label: itemLabel.singular }, { label: "Status" }]}
      isNamed
      rows={view.adsetRows.map((row) => ({
        id: row.id,
        to: buildAdsetDetailPath(view.campaign_id, row.id, adAccountId),
        leading: [row.name, <AdStatusLabel status={row.status} />],
        metrics: row,
      }))}
      columnChoice={columnChoice}
      formatMetric={(metrics, column) => formatAdMetric(metrics, column.id, view.currency_code)}
      emptyMessage={`No ${itemLabel.plural.toLowerCase()} ran in this period. Choose another period.`}
    />
  );
}
