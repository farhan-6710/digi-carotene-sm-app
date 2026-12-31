import { GOOGLE_KPIS } from "@/constants/results/campaigns/googleKpis";
import {
  buildGoogleKpiValues,
  campaignTypeLabel,
  formatGoogleKpiValue,
} from "@/utils/results/campaigns/googleCampaigns";
import { formatCompact } from "@/utils/results/shared/formatters";

// The Google numbers that are not on the cards of a campaign
const GOOGLE_DETAIL_KPI_IDS = ["conversion_rate", "conversion_value", "roas"];

function googleCampaignDetails(view) {
  const values = buildGoogleKpiValues(view);
  return GOOGLE_DETAIL_KPI_IDS.map((id) => ({
    label: GOOGLE_KPIS[id].label,
    value: formatGoogleKpiValue(GOOGLE_KPIS[id].format, values[id], view.currency_code),
  }));
}

// The ID of an ad set or ad
function getItemId(level, view, isGoogle) {
  if (level === "adset") return { label: isGoogle ? "Ad group ID" : "Ad set ID", value: view.adset_id };
  return { label: "Ad ID", value: view.ad_id };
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
  return [...reach, account, getItemId(level, view, isGoogle)];
}
