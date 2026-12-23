import { DetailsCard } from "@/components/clients/DetailsCard";
import { GrowthSpendChart } from "@/components/growth/charts/GrowthSpendChart";
import { AdCreativeCard } from "@/components/growth/detail/AdCreativeCard";
import { AdsetAudienceCard } from "@/components/growth/detail/AdsetAudienceCard";
import { AdStatusLabel } from "@/components/growth/shared/AdStatusLabel";
import { AdsetsTable } from "@/components/growth/tables/AdsetsTable";
import { AdsTable } from "@/components/growth/tables/AdsTable";
import { DailyMetricsTable } from "@/components/growth/tables/DailyMetricsTable";
import { GoogleDailyMetricsTable } from "@/components/growth/tables/GoogleDailyMetricsTable";
import { FadeIn } from "@/components/shared/FadeIn";
import { StatsCards } from "@/components/shared/StatsCards";
import { useAdColumns } from "@/hooks/growth/campaigns/useAdColumns";
import { buildAdItemDetails } from "@/utils/growth/campaigns/adItemDetails";
import { buildAdNumberCards } from "@/utils/growth/campaigns/adNumberCards";
import { googleCampaignChildEntityLabel, resolveGoogleCampaignType } from "@/utils/growth/campaigns/campaignTypeUtils";

const META_ADSET_LABEL = { singular: "Ad set", plural: "Ad sets" };

// The results of one campaign, ad set or ad: the headline numbers, the chart, what is inside it, then every day
export function AdItemResults({ level, itemId, view, range, adAccountId, isGoogle }) {
  // The tables of a page show the same columns
  const columnChoice = useAdColumns(isGoogle);
  const dayCount = view.dailyRows.length;
  const adsetLabel = isGoogle
    ? googleCampaignChildEntityLabel(resolveGoogleCampaignType(view.objective))
    : META_ADSET_LABEL;

  return (
    <>
      <StatsCards cards={buildAdNumberCards(view, view.currency_code, `in ${dayCount} ${dayCount === 1 ? "day" : "days"}`)} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <GrowthSpendChart days={view.dailyRows} currencyCode={view.currency_code} />
          {level === "adset" && !isGoogle ? <AdsetAudienceCard adset={view} /> : null}
          {level === "ad" && !isGoogle ? <AdCreativeCard ad={view} /> : null}
        </div>
        <FadeIn>
          <DetailsCard
            details={[
              { label: "Status", value: <AdStatusLabel status={view.status} /> },
              ...buildAdItemDetails(level, view, isGoogle),
            ]}
          />
        </FadeIn>
      </div>

      {level === "campaign" ? (
        <AdsetsTable view={view} adAccountId={adAccountId} columnChoice={columnChoice} itemLabel={adsetLabel} />
      ) : null}
      {level === "adset" ? <AdsTable view={view} adAccountId={adAccountId} columnChoice={columnChoice} /> : null}

      {level === "campaign" && isGoogle ? (
        <GoogleDailyMetricsTable view={view} />
      ) : (
        <DailyMetricsTable
          level={level}
          itemId={itemId}
          view={view}
          range={range}
          isGoogle={isGoogle}
          columnChoice={columnChoice}
        />
      )}
    </>
  );
}
