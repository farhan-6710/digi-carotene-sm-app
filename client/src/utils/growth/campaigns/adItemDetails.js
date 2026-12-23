import { GOOGLE_KPIS } from "@/constants/growth/campaigns/googleKpis";
import { campaignTypeLabel } from "@/utils/growth/campaigns/campaignTypeUtils";
import { buildGoogleKpiValues, formatGoogleKpiValue } from "@/utils/growth/campaigns/googleKpiUtils";
import { formatCompact } from "@/utils/growth/shared/formatters";

// The Google numbers that are not on the cards of a campaign
const GOOGLE_DETAIL_KPI_IDS = ["conversion_rate", "conversion_value", "roas"];

function googleCampaignDetails(view) {
  const values = buildGoogleKpiValues(view);
  return GOOGLE_DETAIL_KPI_IDS.map((id) => ({
    label: GOOGLE_KPIS[id].label,
    value: formatGoogleKpiValue(GOOGLE_KPIS[id].format, values[id], view.currency_code),
  }));
}

// The facts in the Details card of a campaign, ad set or ad: { label, value }
export function buildAdItemDetails(level, view, isGoogle) {
  const account = { label: "Ad account", value: view.account_name };

  if (level === "campaign") {
    return [
      { label: isGoogle ? "Campaign type" : "Goal", value: campaignTypeLabel(isGoogle, view.objective) },
      ...(isGoogle ? googleCampaignDetails(view) : []),
      account,
      { label: "Campaign ID", value: view.campaign_id },
    ];
  }

  const reach = isGoogle ? [] : [{ label: "Reach", value: `${formatCompact(view.reach)} people` }];
  const id =
    level === "adset"
      ? { label: isGoogle ? "Ad group ID" : "Ad set ID", value: view.adset_id }
      : { label: "Ad ID", value: view.ad_id };
  return [...reach, account, id];
}
