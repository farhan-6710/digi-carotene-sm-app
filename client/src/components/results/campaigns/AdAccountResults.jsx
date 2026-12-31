import { Fragment, useMemo } from "react";

import { SpendChart } from "@/components/results/campaigns/SpendChart";
import { CampaignsTable } from "@/components/results/campaigns/CampaignsTable";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";
import { useCampaignFilters } from "@/hooks/results/campaigns/useCampaignFilters";
import { sumAdDays } from "@/utils/results/campaigns/adItemView";
import { buildAdNumberCards, buildAttentionCard } from "@/utils/results/campaigns/adNumberCards";
import { buildCampaignRows, compareCampaigns } from "@/utils/results/campaigns/campaignRows";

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

        {isLoading ? <ChartSkeleton chartClassName="h-60" /> : <SpendChart days={days} currencyCode={currencyCode} />}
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
