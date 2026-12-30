import { Fragment, useMemo } from "react";

import { GrowthSpendChart } from "@/components/growth/charts/GrowthSpendChart";
import { CampaignsTable } from "@/components/growth/tables/CampaignsTable";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";
import { useCampaignFilters } from "@/hooks/growth/campaigns/useCampaignFilters";
import { sumAdDays } from "@/utils/growth/campaigns/adItemView";
import { buildAdNumberCards, buildAttentionCard } from "@/utils/growth/campaigns/adNumberCards";
import { buildCampaignRows, compareCampaigns } from "@/utils/growth/campaigns/campaignRows";

// The headline numbers, the spend chart and the campaigns of one ad account in the chosen period.
// periodKey: another account or period, so the numbers come in softly again
export function AdAccountResults({ days, benchmarks, adAccountId, platform, currencyCode, periodKey, isLoading }) {
  const filters = useCampaignFilters();
  const campaigns = useMemo(
    () => compareCampaigns(buildCampaignRows(days), days, benchmarks, platform),
    [days, benchmarks, platform],
  );
  const campaignCount = `on ${campaigns.length} ${campaigns.length === 1 ? "campaign" : "campaigns"}`;

  return (
    <>
      <Fragment key={periodKey}>
        <StatsCards
          cards={[
            ...buildAdNumberCards(sumAdDays(days), currencyCode, campaignCount),
            buildAttentionCard(campaigns, filters.attentionHref, filters.showsAttention),
          ]}
          isLoading={isLoading}
        />

        {isLoading ? <ChartSkeleton chartClassName="h-60" /> : <GrowthSpendChart days={days} currencyCode={currencyCode} />}
      </Fragment>

      <CampaignsTable
        campaigns={campaigns}
        filters={filters}
        adAccountId={adAccountId}
        isGoogle={platform === "google_ads"}
        currencyCode={currencyCode}
        contentOf={periodKey}
        isLoading={isLoading}
      />
    </>
  );
}
