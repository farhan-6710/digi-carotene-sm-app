import { Link } from "react-router";

import { GapLabel } from "@/components/growth/learning/GapLabel";
import { AdStatusLabel } from "@/components/growth/shared/AdStatusLabel";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { CAMPAIGNS_TABLE_GRID_CLASS } from "@/constants/growth/campaigns/campaignTables";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { cn } from "@/lib/utils";
import { campaignTypeLabel } from "@/utils/growth/campaigns/campaignTypeUtils";
import { kpiLabel } from "@/utils/growth/learning/defaultCampaignKpis";
import { formatKpiValue } from "@/utils/growth/learning/formatKpiValue";
import { formatConversions, formatCurrency, formatPercent } from "@/utils/growth/shared/formatters";
import { stopRowClick } from "@/utils/shared/stopRowClick";

// One campaign. The row opens its numbers, the last cell opens Learning, which says why it does well or not
export function CampaignsTableRow({ campaign, adAccountId, isGoogle, currencyCode }) {
  const { buildCampaignDetailPath, buildCampaignLearningPath } = useGrowthPaths();
  const { primaryKpiKey, primaryKpiCurrent, benchmarkValue } = campaign;
  const benchmarkName = campaign.learningMode === "tracking" ? "benchmark" : "usual";

  return (
    <DataTableRow
      to={buildCampaignDetailPath(campaign.id, adAccountId)}
      className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", CAMPAIGNS_TABLE_GRID_CLASS)}
    >
      <div>
        <p className="font-semibold wrap-anywhere">{campaign.name}</p>
        <p className="text-xs text-muted-foreground">{campaignTypeLabel(isGoogle, campaign.objective)}</p>
      </div>
      <div>
        <AdStatusLabel status={campaign.status} />
      </div>
      <div className="text-right tabular-nums">{formatCurrency(campaign.spend, currencyCode)}</div>
      <div className="text-right tabular-nums">
        {formatConversions(campaign.conversions)}
        <span className="block text-xs text-muted-foreground">CTR {formatPercent(campaign.ctr)}</span>
      </div>
      <div className="text-right tabular-nums">
        {primaryKpiCurrent === null ? <EmptyCell /> : formatKpiValue(primaryKpiKey, primaryKpiCurrent, currencyCode)}
        <span className="block text-xs text-muted-foreground">{kpiLabel(primaryKpiKey)}</span>
      </div>
      <div>
        <Link
          to={buildCampaignLearningPath(campaign.id, adAccountId)}
          aria-label={`Learning of ${campaign.name}`}
          className="inline-block rounded-md outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary"
          onClick={stopRowClick}
        >
          <GapLabel status={campaign.gapStatus ?? "not_enough_data"} gap={campaign.gap} />
          {benchmarkValue === null ? null : (
            <span className="block text-xs text-muted-foreground tabular-nums">
              {benchmarkName} {formatKpiValue(primaryKpiKey, benchmarkValue, currencyCode)}
            </span>
          )}
        </Link>
      </div>
    </DataTableRow>
  );
}
