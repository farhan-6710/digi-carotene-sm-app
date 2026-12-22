import { MobileLabel } from "@/components/growth/tables/tableBits";
import { useGoogleDailyColumns } from "@/hooks/growth/campaigns/useGoogleDailyColumns";
import { dailyMetricsGridLayout } from "@/utils/growth/campaigns/dailyMetricsGridLayout";
import { formatGoogleDailyMetricCell } from "@/utils/growth/campaigns/googleCampaignDailyMetrics";
import { dayLabel } from "@/utils/growth/shared/formatters";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { MultiSelect } from "@/components/shared/MultiSelect";
import { cn } from "@/lib/utils";

/** Google daily table — pick any columns; right-click headers to reorder. */
export function GoogleCampaignDailyMetricsTable({
  rows,
  currencyCode,
  typeId,
}) {
  const { metricOptions, columnIds, setColumnIds, moveColumn, selectedMetrics, columns } =
    useGoogleDailyColumns(typeId);

  const layout = dailyMetricsGridLayout(Math.max(selectedMetrics.length, 1));

  return (
    <DataTable
      title="Daily metrics"
      description="Day-by-day results. Pick columns; click or two-finger tap a header to reorder."
      gridClass={layout.gridClass}
      gridStyle={layout.gridStyle}
      contentMinWidthPx={layout.contentMinWidthPx}
      columns={columns}
      onColumnMove={moveColumn}
      headerAside={
        <TableFilters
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
        </TableFilters>
      }
      isLoading={false}
      count={rows.length}
      isEmpty={rows.length === 0}
      emptyMessage="This campaign has no daily results in the selected period."
    >
      {rows.map((row) => (
        <div
          key={row.metric_date}
          className={cn(
            "items-center gap-4 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40",
            layout.gridClass,
          )}
          style={layout.gridStyle}
        >
          <div className="text-sm font-medium text-foreground">
            <MobileLabel>DATE</MobileLabel>
            {dayLabel(row.metric_date)}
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
    </DataTable>
  );
}
