import { Link } from "react-router";

import { AdMetricCells } from "@/features/growth-and-analytics/components/tables/AdMetricCells";
import { DailyMetricsBreakdownSelect } from "@/features/growth-and-analytics/components/tables/DailyMetricsBreakdownSelect";
import { DemographicLeadingCells } from "@/features/growth-and-analytics/components/tables/DemographicLeadingCells";
import {
  MobileLabel,
  StatusBadge,
} from "@/features/growth-and-analytics/components/tables/tableBits";
import {
  AD_METRICS_DOUBLE_GRID_CLASS,
  adMetricColumns,
  ADS_BREAKDOWN_GRID_CLASS,
  ADS_TABLE_GRID_CLASS,
} from "@/features/growth-and-analytics/constants/campaigns/adMetricsTable";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import type { AdsTableProps } from "@/features/growth-and-analytics/types/campaignComponents";
import { getBreakdownTableMode } from "@/features/growth-and-analytics/utils/campaigns/breakdownTableMode";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { cn } from "@/shared/lib/utils";

export function AdsTable({
  rows,
  campaignId,
  adsetId,
  adAccountId,
  currencyCode,
  platform = "meta_ads",
  breakdowns,
  onBreakdownsChange,
  demographicView,
  isDemographicLoading,
  showDemographicBreakdown = true,
}: AdsTableProps) {
  const { buildAdDetailPath } = useGrowthPaths();
  const isGoogle = platform === "google_ads";
  const parentLabel = isGoogle ? "ad group" : "ad set";
  const mode = getBreakdownTableMode(breakdowns, showDemographicBreakdown, [{ label: "AD" }, { label: "STATUS" }]);
  const { isBreakdown, isTwoDimensional, leadingColumns, breakdownTitle } = mode;
  const total = isBreakdown ? demographicView.rows.length : rows.length;
  const breakdownGrid = isBreakdown ? ADS_BREAKDOWN_GRID_CLASS : ADS_TABLE_GRID_CLASS;
  const gridClass = isTwoDimensional ? AD_METRICS_DOUBLE_GRID_CLASS : breakdownGrid;

  return (
    <DirectoryTable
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
          <ListingFiltersChrome
            title="Breakdown"
            activeCount={breakdowns.length > 0 ? 1 : 0}
            className="w-full sm:w-72"
          >
            <DailyMetricsBreakdownSelect
              value={breakdowns}
              onChange={onBreakdownsChange}
              emptyLabel="Ads"
            />
          </ListingFiltersChrome>
        ) : undefined
      }
      isLoading={isBreakdown ? isDemographicLoading : false}
      count={total}
      isEmpty={total === 0}
      emptyMessage={
        isBreakdown
          ? `This ${parentLabel} has no ${breakdownTitle.toLowerCase()} results in the selected period.`
          : `This ${parentLabel} has no ads in the selected period.`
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
    </DirectoryTable>
  );
}
