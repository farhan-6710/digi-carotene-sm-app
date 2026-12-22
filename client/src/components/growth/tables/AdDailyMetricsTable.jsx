import { AdMetricCells } from "@/components/growth/tables/AdMetricCells";
import { DailyMetricsBreakdownSelect } from "@/components/growth/tables/DailyMetricsBreakdownSelect";
import { DemographicLeadingCells } from "@/components/growth/tables/DemographicLeadingCells";
import { MobileLabel } from "@/components/growth/tables/tableBits";
import {
  AD_METRICS_DOUBLE_GRID_CLASS,
  AD_DAILY_GRID_CLASS,
  adMetricColumns,
} from "@/constants/growth/campaigns/adMetricsTable";
import { getBreakdownTableMode } from "@/utils/growth/campaigns/breakdownTableMode";
import { dayLabel } from "@/utils/growth/shared/formatters";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { cn } from "@/lib/utils";

export function AdDailyMetricsTable({
  rows,
  currencyCode,
  breakdowns,
  onBreakdownsChange,
  breakdownNumbers,
  showDemographicBreakdown = true,
}) {
  const mode = getBreakdownTableMode(breakdowns, showDemographicBreakdown, [{ label: "DATE" }]);
  const { isBreakdown, isTwoDimensional, leadingColumns, breakdownTitle } = mode;
  const gridClass = isTwoDimensional ? AD_METRICS_DOUBLE_GRID_CLASS : AD_DAILY_GRID_CLASS;

  return (
    <DataTable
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
          <TableFilters
            title="Breakdown"
            activeCount={breakdowns.length > 0 ? 1 : 0}
            className="w-full sm:w-72"
          >
            <DailyMetricsBreakdownSelect
              value={breakdowns}
              onChange={onBreakdownsChange}
            />
          </TableFilters>
        ) : undefined
      }
      isLoading={isBreakdown ? breakdownNumbers.isLoading : false}
      count={isBreakdown ? breakdownNumbers.rows.length : rows.length}
      isEmpty={(isBreakdown ? breakdownNumbers.rows.length : rows.length) === 0}
      emptyMessage={
        isBreakdown
          ? breakdownNumbers.isLoadingError
            ? "These numbers could not be loaded."
            : `This ad has no ${breakdownTitle.toLowerCase()} results in the selected period.`
          : "This ad has no daily results in the selected period."
      }
    >
      {isBreakdown
        ? breakdownNumbers.rows.map((row) => (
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
              key={row.metric_date}
              className={cn(
                "grid items-center gap-2 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40 sm:gap-3",
                gridClass,
              )}
            >
              <div className="text-sm font-medium text-foreground">
                <MobileLabel>DATE</MobileLabel>
                {dayLabel(row.metric_date)}
              </div>
              <AdMetricCells metrics={row} currencyCode={currencyCode} />
            </div>
          ))}
    </DataTable>
  );
}
