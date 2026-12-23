import { AdStatusLabel } from "@/components/growth/shared/AdStatusLabel";
import { MetricsTable } from "@/components/growth/tables/MetricsTable";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { formatAdMetric } from "@/utils/growth/campaigns/dailyMetricsUtils";

// The ads of one ad set. A click opens one
export function AdsTable({ view, adAccountId, columnChoice }) {
  const { buildAdDetailPath } = useGrowthPaths();

  return (
    <MetricsTable
      title="Ads"
      description="The pictures and videos people saw. The most spend comes first."
      leadingColumns={[{ label: "Ad" }, { label: "Status" }]}
      isNamed
      rows={view.adRows.map((row) => ({
        id: row.id,
        to: buildAdDetailPath(view.campaign_id, view.adset_id, row.id, adAccountId),
        leading: [row.name, <AdStatusLabel status={row.status} />],
        metrics: row,
      }))}
      columnChoice={columnChoice}
      formatMetric={(metrics, column) => formatAdMetric(metrics, column.id, view.currency_code)}
      emptyMessage="No ads ran in this period. Choose another period."
    />
  );
}
