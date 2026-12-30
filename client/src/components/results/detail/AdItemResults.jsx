import { DetailsCard } from "@/components/shared/DetailsCard";
import { SpendChart } from "@/components/results/charts/SpendChart";
import { AdCreativeCard } from "@/components/results/detail/AdCreativeCard";
import { AdsetAudienceCard } from "@/components/results/detail/AdsetAudienceCard";
import { AdsetsTable } from "@/components/results/tables/AdsetsTable";
import { AdsTable } from "@/components/results/tables/AdsTable";
import { DailyMetricsTable } from "@/components/results/tables/DailyMetricsTable";
import { GoogleDailyMetricsTable } from "@/components/results/tables/GoogleDailyMetricsTable";
import { RecordColumns } from "@/components/shared/DetailColumns";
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
      <RecordColumns side={<DetailsCard details={buildAdItemDetails(level, view, isGoogle)} />}>
        <SpendChart days={view.dailyRows} currencyCode={view.currency_code} />
        {level === "adset" && !isGoogle ? <AdsetAudienceCard adset={view} /> : null}
        {level === "ad" && !isGoogle ? <AdCreativeCard ad={view} /> : null}
      </RecordColumns>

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
