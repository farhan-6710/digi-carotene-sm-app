import { DetailsCard } from "@/components/shared/DetailsCard";
import { SpendChart } from "@/components/results/campaigns/SpendChart";
import { AdsetsTable } from "@/components/results/campaigns/AdsetsTable";
import { AdsTable } from "@/components/results/campaigns/AdsTable";
import { DailyMetricsTable } from "@/components/results/campaigns/DailyMetricsTable";
import { GoogleDailyMetricsTable } from "@/components/results/campaigns/GoogleDailyMetricsTable";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { FadeIn } from "@/components/shared/FadeIn";
import { SectionCard } from "@/components/shared/SectionCard";
import { useAdColumns } from "@/hooks/results/campaigns/useAdColumns";
import { buildAdItemDetails } from "@/utils/results/campaigns/adItemDetails";
import { getGoogleAdsetLabel, getGoogleCampaignType } from "@/utils/results/campaigns/googleCampaigns";
import { formatCampaignObjective } from "@/utils/results/shared/formatters";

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

// Who sees the ads of a Meta ad set, and where. What Meta did not tell us is left out
function AdsetAudienceCard({ adset }) {
  const details = [
    { label: "Goal", value: adset.performance_goal ? formatCampaignObjective(adset.performance_goal) : null },
    { label: "Age", value: adset.age_summary?.trim() },
    { label: "Location", value: adset.location_summary?.trim() },
    { label: "Placements", value: adset.placements_summary?.trim() },
    { label: "Custom targeting", value: adset.custom_targeting_summary?.trim() },
    { label: "Detailed targeting", value: adset.detailed_targeting_summary?.trim() },
  ].filter(({ value }) => value);

  return details.length > 0 ? <DetailsCard title="Audience" details={details} /> : null;
}

// The words people see in a Meta ad. Its picture stands in the top card
function AdCreativeCard({ ad }) {
  const headline = ad.headline?.trim();
  const text = ad.primary_text?.trim();
  if (!headline && !text) return null;

  return (
    <FadeIn>
      <SectionCard title="Ad text">
        {headline ? <p className="font-semibold wrap-anywhere">{headline}</p> : null}
        {text ? <p className="max-w-prose leading-relaxed whitespace-pre-line wrap-anywhere">{text}</p> : null}
      </SectionCard>
    </FadeIn>
  );
}
