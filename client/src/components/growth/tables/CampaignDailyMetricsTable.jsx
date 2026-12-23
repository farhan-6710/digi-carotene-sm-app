import { DemographicLeadingCells } from "@/components/growth/tables/DemographicLeadingCells";
import { MetaDailyMetricCells } from "@/components/growth/tables/MetaDailyMetricCells";
import { MetaDailyTableOptions } from "@/components/growth/tables/MetaDailyTableOptions";
import { useMetaDailyColumns } from "@/hooks/growth/campaigns/useMetaDailyColumns";
import { getBreakdownTableMode } from "@/utils/growth/campaigns/breakdownTableMode";
import { dailyMetricsGridLayout } from "@/utils/growth/campaigns/dailyMetricsUtils";
import { dayLabel } from "@/utils/growth/shared/formatters";
import { DataTable } from "@/components/shared/DataTable";
import { cn } from "@/lib/utils";

// The days of one Meta campaign, or its numbers split by age, gender or placement
export function CampaignDailyMetricsTable({
  rows,
  currencyCode,
  breakdowns,
  onBreakdownsChange,
  breakdownNumbers,
  showDemographicBreakdown = true,
}) {
  const { metricOptions, selectedColumnIds, setColumnIds, moveColumn, metricColumns } =
    useMetaDailyColumns();

  const mode = getBreakdownTableMode(breakdowns, showDemographicBreakdown, [{ label: "Date" }]);
  const { isBreakdown, isTwoDimensional, leadingColumns, breakdownTitle } = mode;

  const metricCount = Math.max(selectedColumnIds.length, 1);
  const layout = dailyMetricsGridLayout(
    metricCount,
    isTwoDimensional ? 2 : 1,
  );

  return (
    <DataTable
      title={isBreakdown ? breakdownTitle : "Daily metrics"}
      description={
        isBreakdown
          ? `Spend and results split by ${breakdownTitle.toLowerCase()} for the selected period.`
          : "Day-by-day spend and results. Pick columns; click or two-finger tap a header to reorder."
      }
      gridClass={layout.gridClass}
      gridStyle={layout.gridStyle}
      contentMinWidthPx={layout.contentMinWidthPx}
      columns={[...leadingColumns, ...metricColumns]}
      onColumnMove={moveColumn}
      actions={
        <MetaDailyTableOptions
          selectedColumnIds={selectedColumnIds}
          onColumnIdsChange={setColumnIds}
          metricOptions={metricOptions}
          breakdowns={breakdowns}
          onBreakdownsChange={onBreakdownsChange}
          showDemographicBreakdown={showDemographicBreakdown}
        />
      }
      isLoading={isBreakdown ? breakdownNumbers.isLoading : false}
      count={isBreakdown ? breakdownNumbers.rows.length : rows.length}
      isEmpty={(isBreakdown ? breakdownNumbers.rows.length : rows.length) === 0}
      emptyPicture={breakdownNumbers.isLoadingError ? undefined : "no-results"}
      emptyMessage={
        isBreakdown
          ? breakdownNumbers.isLoadingError
            ? "These numbers could not be loaded."
            : `This campaign has no ${breakdownTitle.toLowerCase()} results in the selected period.`
          : "This campaign has no daily results in the selected period."
      }
    >
      {isBreakdown
        ? breakdownNumbers.rows.map((row) => (
            <div
              key={row.id}
              className={cn(
                "items-center gap-4 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40",
                layout.gridClass,
                row.isAgeSummary && "bg-muted/5",
              )}
              style={layout.gridStyle}
            >
              <DemographicLeadingCells row={row} mode={mode} />
              <MetaDailyMetricCells
                metrics={row.metrics}
                currencyCode={currencyCode}
                columnIds={selectedColumnIds}
              />
            </div>
          ))
        : rows.map((row) => (
            <div
              key={row.metric_date}
              className={cn(
                "items-center gap-4 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40",
                layout.gridClass,
              )}
              style={layout.gridStyle}
            >
              <div className="text-sm font-medium text-foreground">
                {dayLabel(row.metric_date)}
              </div>
              <MetaDailyMetricCells
                metrics={row}
                currencyCode={currencyCode}
                columnIds={selectedColumnIds}
              />
            </div>
          ))}
    </DataTable>
  );
}
