import type { CampaignDemographicTableView, DemographicBreakdown } from "@/features/growth-and-analytics/types/demographics";
import { buildCampaignDemographicTableView } from "@/features/growth-and-analytics/utils/campaigns/campaignDemographicBreakdown";
import { extractResultActionTypes } from "@/features/growth-and-analytics/utils/meta/metaConversions";
import { fetchAdAccountAccessToken } from "@/services/growth/growthAccountsService";
import { type AdBreakdownScope, fetchAdBreakdownInsights } from "@/services/growth/metaAdBreakdownService";

/** Meta age / gender / placement insights for one campaign, ad set or ad, as table rows. */
export async function fetchAdBreakdownTableView(
  accountId: string,
  metaAdAccountId: string,
  metaRange: { from: string; to: string },
  scope: AdBreakdownScope,
  ordered: DemographicBreakdown[],
  breakdownKey: string,
  metaBreakdownParam: string,
): Promise<CampaignDemographicTableView> {
  const accessToken = await fetchAdAccountAccessToken(accountId);
  const isPlacement = breakdownKey === "placement";

  const [primaryInsights, resultInsights] = await Promise.all([
    fetchAdBreakdownInsights(
      metaAdAccountId,
      accessToken,
      metaRange,
      scope,
      metaBreakdownParam,
    ),
    // Placement can't return `results`; fetch scope-level totals separately
    // to learn the true Result action type(s) and reconcile conversions.
    isPlacement
      ? fetchAdBreakdownInsights(
          metaAdAccountId,
          accessToken,
          metaRange,
          scope,
          "",
        )
      : Promise.resolve([]),
  ]);

  const ageSummaryInsights =
    breakdownKey === "age,gender"
      ? await fetchAdBreakdownInsights(
          metaAdAccountId,
          accessToken,
          metaRange,
          scope,
          "age",
        )
      : [];

  const resultActionTypes = isPlacement
    ? extractResultActionTypes(resultInsights)
    : undefined;

  return buildCampaignDemographicTableView(
    ordered,
    primaryInsights,
    ageSummaryInsights,
    resultActionTypes,
  );
}
