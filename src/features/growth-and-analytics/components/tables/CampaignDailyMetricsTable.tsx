import { DemographicLeadingCells } from "@/features/growth-and-analytics/components/tables/DemographicLeadingCells";
import { MetaDailyMetricCells } from "@/features/growth-and-analytics/components/tables/MetaDailyMetricCells";
import { MetaDailyTableOptions } from "@/features/growth-and-analytics/components/tables/MetaDailyTableOptions";
import { MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import { useMetaDailyColumns } from "@/features/growth-and-analytics/hooks/campaigns/useMetaDailyColumns";
import type { CampaignDailyMetricsTableProps } from "@/features/growth-and-analytics/types/campaignComponents";
import { getBreakdownTableMode } from "@/features/growth-and-analytics/utils/campaigns/breakdownTableMode";
import { dailyMetricsGridLayout } from "@/features/growth-and-analytics/utils/campaigns/dailyMetricsGridLayout";
import { dayLabel } from "@/features/growth-and-analytics/utils/shared/formatters";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { cn } from "@/shared/lib/utils";

export function CampaignDailyMetricsTable({
  rows,
  currencyCode,
  breakdowns,
  onBreakdownsChange,
  demographicView,
  isDemographicLoading,
  showDemographicBreakdown = true,
}: CampaignDailyMetricsTableProps) {
  const { metricOptions, selectedColumnIds, setColumnIds, moveColumn, metricColumns } =
    useMetaDailyColumns();

  const mode = getBreakdownTableMode(breakdowns, showDemographicBreakdown, [{ label: "DATE" }]);
  const { isBreakdown, isTwoDimensional, leadingColumns, breakdownTitle } = mode;

  const metricCount = Math.max(selectedColumnIds.length, 1);
  const layout = dailyMetricsGridLayout(
    metricCount,
    isTwoDimensional ? 2 : 1,
  );


  return (
    <DirectoryTable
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
      headerAside={
        <MetaDailyTableOptions
          selectedColumnIds={selectedColumnIds}
          onColumnIdsChange={setColumnIds}
          metricOptions={metricOptions}
          breakdowns={breakdowns}
          onBreakdownsChange={onBreakdownsChange}
          showDemographicBreakdown={showDemographicBreakdown}
        />
      }
      isLoading={isBreakdown ? isDemographicLoading : false}
      count={isBreakdown ? demographicView.rows.length : rows.length}
      isEmpty={(isBreakdown ? demographicView.rows.length : rows.length) === 0}
      emptyMessage={
        isBreakdown
          ? `This campaign has no ${breakdownTitle.toLowerCase()} results in the selected period.`
          : "This campaign has no daily results in the selected period."
      }
    >
      {isBreakdown
        ? demographicView.rows.map((row) => (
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
              <MetaDailyMetricCells
                metrics={row}
                currencyCode={currencyCode}
                columnIds={selectedColumnIds}
              />
            </div>
          ))}
    </DirectoryTable>
  );
}
