import { MousePointerClick, Target, TrendingUp, Wallet } from "lucide-react";

import {
  googleCampaignTypeKpis,
  resolveGoogleCampaignType,
} from "@/features/growth-and-analytics/utils/campaigns/resolveGoogleCampaignType";
import {
  formatCompact,
  formatCpm,
  formatCurrency,
  formatNumber,
} from "@/features/growth-and-analytics/utils/shared/formatters";

/** True when every campaign type in the set includes avg_cpc in the Google matrix. */
function rowsSupportAvgCpc(rows) {
  if (rows.length === 0) return true;
  const typeIds = new Set(
    rows.map((row) => resolveGoogleCampaignType(row.objective)),
  );
  for (const typeId of typeIds) {
    if (!googleCampaignTypeKpis(typeId).includes("avg_cpc")) {
      return false;
    }
  }
  return true;
}

export function buildCampaignStatCards(rows, currency, platform = "meta_ads") {
  const spend = rows.reduce((sum, row) => sum + row.spend, 0);
  const impressions = rows.reduce((sum, row) => sum + row.impressions, 0);
  const clicks = rows.reduce((sum, row) => sum + row.clicks, 0);
  const conversions = rows.reduce((sum, row) => sum + row.conversions, 0);
  const campaignCount = new Set(rows.map((row) => row.campaignId)).size;
  const description = `Across ${campaignCount} campaigns`;
  const showCpc = platform === "google_ads" && rowsSupportAvgCpc(rows);
  const avgCpc = clicks > 0 ? spend / clicks : 0;

  return [
    {
      id: "spend",
      label: "Total Spend",
      value: formatCurrency(spend, currency),
      description: "In selected range",
      icon: Wallet,
    },
    {
      id: "impressions",
      label: "Impressions",
      value: formatCompact(impressions),
      description,
      icon: Target,
    },
    {
      id: "clicks",
      label: "Clicks",
      value: formatCompact(clicks),
      description,
      icon: MousePointerClick,
    },
    showCpc
      ? {
          id: "avg_cpc",
          label: "Cost per click",
          value: formatCpm(avgCpc, currency),
          description: "In selected range",
          icon: TrendingUp,
        }
      : {
          id: "conversions",
          label: "Conversions",
          value: formatNumber(conversions),
          description: "In selected range",
          icon: TrendingUp,
        },
  ];
}
