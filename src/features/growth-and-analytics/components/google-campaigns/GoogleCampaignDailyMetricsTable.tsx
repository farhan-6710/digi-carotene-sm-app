import { MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import { useGoogleDailyColumns } from "@/features/growth-and-analytics/hooks/campaigns/useGoogleDailyColumns";
import type { GoogleCampaignDailyMetricsTableProps } from "@/features/growth-and-analytics/types/campaignComponents";
import { dailyMetricsGridLayout } from "@/features/growth-and-analytics/utils/campaigns/dailyMetricsGridLayout";
import { formatGoogleDailyMetricCell } from "@/features/growth-and-analytics/utils/campaigns/googleCampaignDailyMetrics";
import { dayLabel } from "@/features/growth-and-analytics/utils/shared/formatters";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { MultiSelect } from "@/shared/components/MultiSelect";
import { cn } from "@/shared/lib/utils";

/** Google daily table — pick any columns; right-click headers to reorder. */
export function GoogleCampaignDailyMetricsTable({
  rows,
  currencyCode,
  typeId,
}: GoogleCampaignDailyMetricsTableProps) {
  const { metricOptions, columnIds, setColumnIds, moveColumn, selectedMetrics, columns } =
    useGoogleDailyColumns(typeId);

  const layout = dailyMetricsGridLayout(Math.max(selectedMetrics.length, 1));


  return (
    <DirectoryTable
      title="Daily metrics"
      description="Day-by-day results. Pick columns; click or two-finger tap a header to reorder."
      gridClass={layout.gridClass}
      gridStyle={layout.gridStyle}
      contentMinWidthPx={layout.contentMinWidthPx}
      columns={columns}
      onColumnMove={moveColumn}
      headerAside={
        <ListingFiltersChrome
          title="Table options"
          activeCount={columnIds.length > 0 ? 1 : 0}
          className="w-full sm:w-72"
        >
          <MultiSelect
            id="google-daily-metric-columns"
            label="Columns"
            value={columnIds}
            onChange={setColumnIds}
            options={metricOptions}
            placeholder="Select columns"
            emptyMessage="No metrics available."
          />
        </ListingFiltersChrome>
      }
      isLoading={false}
      count={rows.length}
      isEmpty={rows.length === 0}
      emptyMessage="This campaign has no daily results in the selected period."
    >
      {rows.map((row) => (
        <div
          key={row.date}
          className={cn(
            "items-center gap-4 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40",
            layout.gridClass,
          )}
          style={layout.gridStyle}
        >
          <div className="text-sm font-medium text-foreground">
            <MobileLabel>DATE</MobileLabel>
            {dayLabel(row.date)}
          </div>
          {selectedMetrics.length === 0 ? (
            <div className="text-right text-sm text-muted-foreground">—</div>
          ) : (
            selectedMetrics.map((metric) => (
              <div
                key={metric.id}
                className={cn(
                  "text-right font-mono text-sm text-foreground",
                  metric.id === "conversions" && "text-primary",
                )}
              >
                <MobileLabel>{metric.label.toUpperCase()}</MobileLabel>
                {formatGoogleDailyMetricCell(row, metric.id, currencyCode)}
              </div>
            ))
          )}
        </div>
      ))}
    </DirectoryTable>
  );
}
