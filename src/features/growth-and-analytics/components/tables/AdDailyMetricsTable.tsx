import { AdMetricCells } from "@/features/growth-and-analytics/components/tables/AdMetricCells";
import { DailyMetricsBreakdownSelect } from "@/features/growth-and-analytics/components/tables/DailyMetricsBreakdownSelect";
import { DemographicLeadingCells } from "@/features/growth-and-analytics/components/tables/DemographicLeadingCells";
import { MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import {
  AD_METRICS_DOUBLE_GRID_CLASS,
  AD_DAILY_GRID_CLASS,
  adMetricColumns,
} from "@/features/growth-and-analytics/constants/campaigns/adMetricsTable";
import type { AdDailyMetricsTableProps } from "@/features/growth-and-analytics/types/campaignComponents";
import { getBreakdownTableMode } from "@/features/growth-and-analytics/utils/campaigns/breakdownTableMode";
import { dayLabel } from "@/features/growth-and-analytics/utils/shared/formatters";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { cn } from "@/shared/lib/utils";

export function AdDailyMetricsTable({
  rows,
  currencyCode,
  breakdowns,
  onBreakdownsChange,
  demographicView,
  isDemographicLoading,
  showDemographicBreakdown = true,
}: AdDailyMetricsTableProps) {
  const mode = getBreakdownTableMode(breakdowns, showDemographicBreakdown, [{ label: "DATE" }]);
  const { isBreakdown, isTwoDimensional, leadingColumns, breakdownTitle } = mode;
  const gridClass = isTwoDimensional ? AD_METRICS_DOUBLE_GRID_CLASS : AD_DAILY_GRID_CLASS;

  return (
    <DirectoryTable
      title={isBreakdown ? breakdownTitle : "Daily metrics"}
      description={
        isBreakdown
          ? `Spend and results split by ${breakdownTitle.toLowerCase()} for the selected period.`
          : "Day-by-day spend and results for the selected period."
      }
      gridClass={gridClass}
      columns={[...leadingColumns, ...adMetricColumns]}
      headerAside={
        showDemographicBreakdown ? (
          <ListingFiltersChrome
            title="Breakdown"
            activeCount={breakdowns.length > 0 ? 1 : 0}
            className="w-full sm:w-72"
          >
            <DailyMetricsBreakdownSelect
              value={breakdowns}
              onChange={onBreakdownsChange}
            />
          </ListingFiltersChrome>
        ) : undefined
      }
      isLoading={isBreakdown ? isDemographicLoading : false}
      count={isBreakdown ? demographicView.rows.length : rows.length}
      isEmpty={(isBreakdown ? demographicView.rows.length : rows.length) === 0}
      emptyMessage={
        isBreakdown
          ? `This ad has no ${breakdownTitle.toLowerCase()} results in the selected period.`
          : "This ad has no daily results in the selected period."
      }
    >
      {isBreakdown
        ? demographicView.rows.map((row) => (
            <div
              key={row.id}
              className={cn(
                "grid items-center gap-2 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40 sm:gap-3",
                gridClass,
                row.isAgeSummary && "bg-muted/5",
              )}
            >
              <DemographicLeadingCells row={row} mode={mode} />
              <AdMetricCells metrics={row.metrics} currencyCode={currencyCode} />
            </div>
          ))
        : rows.map((row) => (
            <div
              key={row.date}
              className={cn(
                "grid items-center gap-2 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40 sm:gap-3",
                gridClass,
              )}
            >
              <div className="text-sm font-medium text-foreground">
                <MobileLabel>DATE</MobileLabel>
                {dayLabel(row.date)}
              </div>
              <AdMetricCells metrics={row} currencyCode={currencyCode} />
            </div>
          ))}
    </DirectoryTable>
  );
}
