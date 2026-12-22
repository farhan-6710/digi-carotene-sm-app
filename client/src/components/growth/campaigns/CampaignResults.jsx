import { useMemo } from "react";

import { GrowthSpendChart } from "@/components/growth/charts/GrowthSpendChart";
import { CampaignTable } from "@/components/growth/tables/CampaignTable";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";
import { buildCampaignRows } from "@/utils/growth/campaigns/campaignMetrics";
import { buildSpendTrend, spendTrendChartTitle } from "@/utils/growth/campaigns/campaignSpendTrend";
import { buildCampaignStatCards } from "@/utils/growth/campaigns/campaignStatCards";
import { enrichCampaignRowsWithLearning } from "@/utils/growth/learning/enrichCampaignRowsWithLearning";

// The number cards, the spend chart and the campaign table of one ad account in the chosen period
export function CampaignResults({ days, benchmarks, adAccountId, platform, currencyCode, isLoading }) {
  const statCards = useMemo(() => buildCampaignStatCards(days, currencyCode, platform), [days, currencyCode, platform]);
  const spendTrend = useMemo(() => buildSpendTrend(days), [days]);
  const campaignRows = useMemo(
    () => enrichCampaignRowsWithLearning(buildCampaignRows(days), days, benchmarks, platform),
    [days, benchmarks, platform],
  );

  return (
    <>
      <StatsCards cards={statCards} isLoading={isLoading} />

      {isLoading ? (
        <ChartSkeleton chartClassName="h-72" />
      ) : (
        <>
          <GrowthSpendChart
            title={spendTrendChartTitle(spendTrend.granularity)}
            description="Ad spend and conversions across the selected period."
            data={spendTrend.points}
            granularity={spendTrend.granularity}
          />
          <CampaignTable
            rows={campaignRows}
            adAccountId={adAccountId}
            platform={platform}
            currencyCode={currencyCode}
          />
        </>
      )}
    </>
  );
}
