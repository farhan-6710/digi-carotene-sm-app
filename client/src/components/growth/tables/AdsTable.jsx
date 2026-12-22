import { Link } from "react-router";

import { AdMetricCells } from "@/components/growth/tables/AdMetricCells";
import { DailyMetricsBreakdownSelect } from "@/components/growth/tables/DailyMetricsBreakdownSelect";
import { DemographicLeadingCells } from "@/components/growth/tables/DemographicLeadingCells";
import {
  MobileLabel,
  StatusBadge,
} from "@/components/growth/tables/tableBits";
import {
  AD_METRICS_DOUBLE_GRID_CLASS,
  adMetricColumns,
  ADS_BREAKDOWN_GRID_CLASS,
  ADS_TABLE_GRID_CLASS,
} from "@/constants/growth/campaigns/adMetricsTable";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { getBreakdownTableMode } from "@/utils/growth/campaigns/breakdownTableMode";
import { DataTable } from "@/components/shared/DataTable";
import { TableFilters } from "@/components/shared/TableFilters";
import { cn } from "@/lib/utils";

export function AdsTable({
  rows,
  campaignId,
  adsetId,
  adAccountId,
  currencyCode,
  platform = "meta_ads",
  breakdowns,
  onBreakdownsChange,
  breakdownNumbers,
  showDemographicBreakdown = true,
}) {
  const { buildAdDetailPath } = useGrowthPaths();
  const isGoogle = platform === "google_ads";
  const parentLabel = isGoogle ? "ad group" : "ad set";
  const mode = getBreakdownTableMode(breakdowns, showDemographicBreakdown, [{ label: "AD" }, { label: "STATUS" }]);
  const { isBreakdown, isTwoDimensional, leadingColumns, breakdownTitle } = mode;
  const total = isBreakdown ? breakdownNumbers.rows.length : rows.length;
  const breakdownGrid = isBreakdown ? ADS_BREAKDOWN_GRID_CLASS : ADS_TABLE_GRID_CLASS;
  const gridClass = isTwoDimensional ? AD_METRICS_DOUBLE_GRID_CLASS : breakdownGrid;

  return (
    <DataTable
      title={isBreakdown ? breakdownTitle : "Ads"}
      description={
        isBreakdown
          ? `Spend and results split by ${breakdownTitle.toLowerCase()} across this ${parentLabel}.`
          : `Spend and performance by ad in this ${parentLabel}.`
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
              emptyLabel="Ads"
            />
          </TableFilters>
        ) : undefined
      }
      isLoading={isBreakdown ? breakdownNumbers.isLoading : false}
      count={total}
      isEmpty={total === 0}
      emptyMessage={
        isBreakdown
          ? breakdownNumbers.isLoadingError
            ? "These numbers could not be loaded."
            : `This ${parentLabel} has no ${breakdownTitle.toLowerCase()} results in the selected period.`
          : `This ${parentLabel} has no ads in the selected period.`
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
              key={row.id}
              className={cn(
                "grid items-center gap-2 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40 sm:gap-3",
                gridClass,
              )}
            >
              <div className="min-w-0 text-sm font-medium text-foreground">
                <MobileLabel>AD</MobileLabel>
                <Link
                  to={buildAdDetailPath(campaignId, adsetId, row.id, adAccountId)}
                  className="line-clamp-2 text-primary hover:underline"
                >
                  {row.name}
                </Link>
              </div>
              <div>
                <MobileLabel>STATUS</MobileLabel>
                <StatusBadge status={row.status} />
              </div>
              <AdMetricCells metrics={row} currencyCode={currencyCode} />
            </div>
          ))}
    </DataTable>
  );
}
