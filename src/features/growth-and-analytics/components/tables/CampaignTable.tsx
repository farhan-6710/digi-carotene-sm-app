import { Link } from "react-router";

import { CampaignTableKpiCells } from "@/features/growth-and-analytics/components/tables/CampaignTableKpiCells";
import {
  MobileLabel,
  StatusBadge,
} from "@/features/growth-and-analytics/components/tables/tableBits";
import { CAMPAIGN_TABLE_GRID_CLASS } from "@/features/growth-and-analytics/constants/campaigns/campaignTable";
import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import type { CampaignTableProps } from "@/features/growth-and-analytics/types/campaignComponents";
import { campaignTypeLabel } from "@/features/growth-and-analytics/utils/campaigns/campaignTypeLabel";
import {
  formatCompact,
  formatCurrency,
  formatPercent,
} from "@/features/growth-and-analytics/utils/shared/formatters";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { cn } from "@/shared/lib/utils";

export function CampaignTable({
  rows,
  adAccountId,
  platform = "meta_ads",
}: CampaignTableProps) {
  const { buildCampaignDetailPath, buildCampaignLearningPath } = useGrowthPaths();
  const isGoogle = platform === "google_ads";
  const objectiveLabel = isGoogle ? "CAMPAIGN TYPE" : "OBJECTIVE";

  return (
    <DirectoryTable
      title="Campaign Breakdown"
      description="Spend, gap to benchmark, and learning mode."
      gridClass={CAMPAIGN_TABLE_GRID_CLASS}
      columns={[
        { label: "CAMPAIGN" },
        { label: objectiveLabel },
        { label: "STATUS" },
        { label: "SPEND", align: "right" },
        { label: "PRIMARY KPI", align: "right" },
        { label: "GAP", align: "right" },
        { label: "LEARNING" },
      ]}
      isLoading={false}
      count={rows.length}
      isEmpty={rows.length === 0}
      emptyMessage="No campaigns for this ad account yet."
    >
      {rows.map((row) => (
        <div
          key={row.id}
          className={cn(
            "grid items-center gap-2 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40 sm:gap-4",
            CAMPAIGN_TABLE_GRID_CLASS,
          )}
        >
          <div className="min-w-0 text-sm font-medium text-foreground">
            <MobileLabel>CAMPAIGN</MobileLabel>
            <Link
              to={buildCampaignDetailPath(row.id, adAccountId)}
              className="line-clamp-2 text-primary hover:underline"
            >
              {row.name}
            </Link>
          </div>
          <div className="text-sm text-muted-foreground">
            <MobileLabel>{objectiveLabel}</MobileLabel>
            {campaignTypeLabel(isGoogle, row.objective)}
          </div>
          <div>
            <MobileLabel>STATUS</MobileLabel>
            <StatusBadge status={row.status} />
          </div>
          <div className="text-right font-mono text-sm text-foreground">
            <MobileLabel>SPEND</MobileLabel>
            {formatCurrency(row.spend)}
          </div>
          <CampaignTableKpiCells row={row} />
          <div className="text-sm">
            <MobileLabel>LEARNING</MobileLabel>
            <Link
              to={buildCampaignLearningPath(row.id, adAccountId)}
              className="capitalize text-primary hover:underline"
            >
              {row.learningMode ?? "open"}
            </Link>
            <span className="mt-0.5 block text-[11px] text-muted-foreground">
              CTR {formatPercent(row.ctr)} · {formatCompact(row.conversions)}{" "}
              conv.
            </span>
          </div>
        </div>
      ))}
    </DirectoryTable>
  );
}
