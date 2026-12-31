import { DetailsCard } from "@/components/shared/DetailsCard";
import { SpendChart } from "@/components/results/campaigns/SpendChart";
import { AdCreativeCard } from "@/components/results/campaigns/AdCreativeCard";
import { AdsetAudienceCard } from "@/components/results/campaigns/AdsetAudienceCard";
import { AdsetsTable } from "@/components/results/campaigns/AdsetsTable";
import { AdsTable } from "@/components/results/campaigns/AdsTable";
import { DailyMetricsTable } from "@/components/results/campaigns/DailyMetricsTable";
import { GoogleDailyMetricsTable } from "@/components/results/campaigns/GoogleDailyMetricsTable";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { useAdColumns } from "@/hooks/results/campaigns/useAdColumns";
import { buildAdItemDetails } from "@/utils/results/campaigns/adItemDetails";
import { getGoogleAdsetLabel, getGoogleCampaignType } from "@/utils/results/campaigns/googleCampaigns";

const META_ADSET_LABEL = { singular: "Ad set", plural: "Ad sets" };

// The results of one campaign, ad set or ad: the chart beside the facts, what is inside it, then every day
export function AdItemResults({ level, itemId, view, range, adAccountId, isGoogle }) {
  // The tables of a page show the same columns
  const columnChoice = useAdColumns(isGoogle);
  const adsetLabel = isGoogle
    ? getGoogleAdsetLabel(getGoogleCampaignType(view.objective))
    : META_ADSET_LABEL;

  return (
    <>
      <DetailColumns side={<DetailsCard details={buildAdItemDetails(level, view, isGoogle)} />}>
        <SpendChart days={view.dailyRows} currencyCode={view.currency_code} />
        {level === "adset" && !isGoogle ? <AdsetAudienceCard adset={view} /> : null}
        {level === "ad" && !isGoogle ? <AdCreativeCard ad={view} /> : null}
      </DetailColumns>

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
