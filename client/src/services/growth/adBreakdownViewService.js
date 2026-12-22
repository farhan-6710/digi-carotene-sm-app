import { buildCampaignDemographicTableView } from "@/features/growth-and-analytics/utils/campaigns/campaignDemographicBreakdown";
import { extractResultActionTypes } from "@/features/growth-and-analytics/utils/meta/metaConversions";
import { fetchAdBreakdownInsights } from "@/services/growth/metaAdBreakdownService";

/** Meta age / gender / placement insights for one campaign, ad set or ad, as table rows. */
export async function fetchAdBreakdownTableView(
  metaAdAccountId,
  metaRange,
  scope,
  ordered,
  breakdownKey,
  metaBreakdownParam,
) {
  const isPlacement = breakdownKey === "placement";

  const [primaryInsights, resultInsights] = await Promise.all([
    fetchAdBreakdownInsights(
      metaAdAccountId,
      metaRange,
      scope,
      metaBreakdownParam,
    ),
    // Placement can't return `results`; fetch scope-level totals separately
    // to learn the true Result action type(s) and reconcile conversions.
    isPlacement
      ? fetchAdBreakdownInsights(
          metaAdAccountId,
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
