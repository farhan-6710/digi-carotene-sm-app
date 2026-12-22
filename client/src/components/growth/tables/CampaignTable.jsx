import { Link } from "react-router";

import { CampaignTableKpiCells } from "@/components/growth/tables/CampaignTableKpiCells";
import {
  MobileLabel,
  StatusBadge,
} from "@/components/growth/tables/tableBits";
import { CAMPAIGN_TABLE_GRID_CLASS } from "@/constants/growth/campaigns/campaignTable";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { campaignTypeLabel } from "@/utils/growth/campaigns/campaignTypeLabel";
import {
  formatCompact,
  formatCurrency,
  formatPercent,
} from "@/utils/growth/shared/formatters";
import { DataTable } from "@/components/shared/DataTable";
import { cn } from "@/lib/utils";

// A row for each campaign: its spend, its main number against the benchmark, and a link to its learning tab
export function CampaignTable({ rows, adAccountId, platform, currencyCode }) {
  const { buildCampaignDetailPath, buildCampaignLearningPath } = useGrowthPaths();
  const isGoogle = platform === "google_ads";
  const objectiveLabel = isGoogle ? "CAMPAIGN TYPE" : "OBJECTIVE";

  return (
    <DataTable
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
            {formatCurrency(row.spend, currencyCode)}
          </div>
          <CampaignTableKpiCells row={row} currencyCode={currencyCode} />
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
    </DataTable>
  );
}
