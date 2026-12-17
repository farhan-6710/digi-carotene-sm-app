import { Link } from "react-router";

import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { cn } from "@/shared/lib/utils";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { MobileLabel, StatusBadge } from "@/features/growth-and-analytics/components/tables/tableBits";
import type { AdsetsTableProps } from "@/features/growth-and-analytics/types/campaignComponents";
import {
  formatCompact,
  formatCpm,
  formatCurrency,
  formatFrequency,
  formatPercent,
} from "@/features/growth-and-analytics/utils/shared/formatters";
import { ADSETS_TABLE_GRID_CLASS } from "@/features/growth-and-analytics/constants/campaigns/campaignTable";

export function AdsetsTable({
  rows,
  campaignId,
  adAccountId,
  currencyCode,
  platform = "meta_ads",
  entityLabel,
}: AdsetsTableProps) {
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
    <DirectoryTable
      title={plural}
      description={description}
      gridClass={ADSETS_TABLE_GRID_CLASS}
      columns={[
        { label: entityColumn },
        { label: "STATUS" },
        { label: "SPEND", align: "right" },
        { label: "IMPRESSIONS", align: "right" },
        { label: "REACH", align: "right" },
        { label: "CLICKS", align: "right" },
        { label: "CTR", align: "right" },
        { label: "CPM", align: "right" },
        { label: "FREQ.", align: "right" },
        { label: "CONVERSIONS", align: "right" },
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
            ADSETS_TABLE_GRID_CLASS,
          )}
        >
          <div className="min-w-0 text-sm font-medium text-foreground">
            <MobileLabel>{entityColumn}</MobileLabel>
            <Link
              to={buildAdsetDetailPath(campaignId, row.id, adAccountId)}
              className="line-clamp-2 text-primary hover:underline"
            >
              {row.name}
            </Link>
          </div>
          <div>
            <MobileLabel>STATUS</MobileLabel>
            <StatusBadge status={row.status} />
          </div>
          <div className="text-right font-mono text-sm text-foreground">
            <MobileLabel>SPEND</MobileLabel>
            {formatCurrency(row.spend, currencyCode)}
          </div>
          <div className="text-right font-mono text-sm text-foreground">
            <MobileLabel>IMPRESSIONS</MobileLabel>
            {formatCompact(row.impressions)}
          </div>
          <div className="text-right font-mono text-sm text-foreground">
            <MobileLabel>REACH</MobileLabel>
            {formatCompact(row.reach)}
          </div>
          <div className="text-right font-mono text-sm text-foreground">
            <MobileLabel>CLICKS</MobileLabel>
            {formatCompact(row.clicks)}
          </div>
          <div className="text-right font-mono text-sm text-foreground">
            <MobileLabel>CTR</MobileLabel>
            {formatPercent(row.ctr)}
          </div>
          <div className="text-right font-mono text-sm text-foreground">
            <MobileLabel>CPM</MobileLabel>
            {formatCpm(row.cpm, currencyCode)}
          </div>
          <div className="text-right font-mono text-sm text-foreground">
            <MobileLabel>FREQ.</MobileLabel>
            {formatFrequency(row.frequency)}
          </div>
          <div className="text-right font-mono text-sm text-primary">
            <MobileLabel>CONVERSIONS</MobileLabel>
            {formatCompact(row.conversions)}
          </div>
        </div>
      ))}
    </DirectoryTable>
  );
}
