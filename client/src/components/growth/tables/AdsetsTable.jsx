import { Link } from "react-router";

import { AdMetricCells } from "@/components/growth/tables/AdMetricCells";
import { adMetricColumns, ADS_TABLE_GRID_CLASS } from "@/constants/growth/campaigns/campaignTables";
import { DataTable } from "@/components/shared/DataTable";
import { cn } from "@/lib/utils";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { StatusBadge } from "@/components/growth/shared/StatusBadge";

// The ad sets of one campaign (Google: ad groups or asset groups)
export function AdsetsTable({
  rows,
  campaignId,
  adAccountId,
  currencyCode,
  platform = "meta_ads",
  entityLabel,
}) {
  const { buildAdsetDetailPath } = useGrowthPaths();
  const isGoogle = platform === "google_ads";
  const plural =
    entityLabel?.plural ?? (isGoogle ? "Ad groups" : "Ad sets");
  const singular =
    entityLabel?.singular ?? (isGoogle ? "Ad group" : "Ad set");
  const entityColumn = singular.toUpperCase();
  const description = `Spend and performance by ${singular.toLowerCase()} in this campaign.`;
  const emptyMessage = `No ${plural.toLowerCase()} for this campaign yet.`;

  return (
    <DataTable
      title={plural}
      description={description}
      gridClass={ADS_TABLE_GRID_CLASS}
      columns={[
        { label: entityColumn },
        { label: "STATUS" },
        ...adMetricColumns,
      ]}
      isLoading={false}
      count={rows.length}
      isEmpty={rows.length === 0}
      emptyMessage={emptyMessage}
    >
      {rows.map((row) => (
        <div
          key={row.id}
          className={cn(
            "grid items-center gap-2 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40 sm:gap-3",
            ADS_TABLE_GRID_CLASS,
          )}
        >
          <div className="min-w-0 text-sm font-medium text-foreground">
            <Link
              to={buildAdsetDetailPath(campaignId, row.id, adAccountId)}
              className="line-clamp-2 text-primary hover:underline"
            >
              {row.name}
            </Link>
          </div>
          <div>
            <StatusBadge status={row.status} />
          </div>
          <AdMetricCells metrics={row} currencyCode={currencyCode} />
        </div>
      ))}
    </DataTable>
  );
}
