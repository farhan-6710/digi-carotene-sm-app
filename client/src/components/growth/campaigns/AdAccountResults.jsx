import { useMemo } from "react";

import { GrowthSpendChart } from "@/components/growth/charts/GrowthSpendChart";
import { CampaignsTable } from "@/components/growth/tables/CampaignsTable";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { FadeInOnce } from "@/components/shared/FadeInOnce";
import { StatsCards } from "@/components/shared/StatsCards";
import { useCampaignFilters } from "@/hooks/growth/campaigns/useCampaignFilters";
import { buildAdNumberCards, buildAttentionCard } from "@/utils/growth/campaigns/adNumberCards";
import { sumAdDays } from "@/utils/growth/campaigns/adHierarchyMetrics";
import { buildCampaignRows } from "@/utils/growth/campaigns/campaignMetrics";
import { enrichCampaignRowsWithLearning } from "@/utils/growth/learning/enrichCampaignRowsWithLearning";

// The headline numbers, the spend chart and the campaigns of one ad account in the chosen period
export function AdAccountResults({ days, benchmarks, adAccountId, platform, currencyCode, isLoading }) {
  const filters = useCampaignFilters();
  const campaigns = useMemo(
    () => enrichCampaignRowsWithLearning(buildCampaignRows(days), days, benchmarks, platform),
    [days, benchmarks, platform],
  );
  const campaignCount = `on ${campaigns.length} ${campaigns.length === 1 ? "campaign" : "campaigns"}`;

  return (
    <FadeInOnce isShown={!isLoading}>
      <StatsCards
        cards={[
          ...buildAdNumberCards(sumAdDays(days), currencyCode, campaignCount),
          buildAttentionCard(campaigns, filters.attentionHref, filters.showsAttention),
        ]}
        isLoading={isLoading}
      />

      {isLoading ? <ChartSkeleton chartClassName="h-60" /> : <GrowthSpendChart days={days} currencyCode={currencyCode} />}

      <CampaignsTable
        campaigns={campaigns}
        filters={filters}
        adAccountId={adAccountId}
        isGoogle={platform === "google_ads"}
        currencyCode={currencyCode}
        isLoading={isLoading}
      />
    </FadeInOnce>
  );
}
