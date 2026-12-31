import { AdStatusLabel } from "@/components/results/shared/AdStatusLabel";
import { MetricsTable } from "@/components/results/campaigns/MetricsTable";
import { useResultsPaths } from "@/hooks/results/shared/useResultsPaths";
import { formatAdMetric } from "@/utils/results/campaigns/metricsTable";

// The ads of one ad set. A click opens one
export function AdsTable({ view, adAccountId, columnChoice }) {
  const { buildAdDetailPath } = useResultsPaths();

  return (
    <MetricsTable
      title="Ads"
      description="See how each ad did. What cost the most comes first."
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
