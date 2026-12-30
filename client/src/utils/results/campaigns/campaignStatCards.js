import { Coins, Eye, MousePointerClick, Target, Wallet } from "lucide-react";

import { formatCompact, formatCpm, formatCurrency, formatNumber } from "@/utils/results/shared/formatters";

// The number cards of an ad account. Google shows the cost per click instead of the conversions
export function buildCampaignStatCards(rows, currency, platform = "meta_ads") {
  const spend = rows.reduce((sum, row) => sum + row.spend, 0);
  const impressions = rows.reduce((sum, row) => sum + row.impressions, 0);
  const clicks = rows.reduce((sum, row) => sum + row.clicks, 0);
  const conversions = rows.reduce((sum, row) => sum + row.conversions, 0);
  const campaignCount = new Set(rows.map((row) => row.campaign_id)).size;
  const description = `Across ${campaignCount} campaigns`;
  const showCpc = platform === "google_ads";
  const avgCpc = clicks > 0 ? spend / clicks : 0;

  return [
    {
      id: "spend",
      icon: Wallet,
      label: "Total Spend",
      value: formatCurrency(spend, currency),
      description: "In selected range",
    },
    {
      id: "impressions",
      icon: Eye,
      label: "Impressions",
      value: formatCompact(impressions),
      description,
    },
    {
      id: "clicks",
      icon: MousePointerClick,
      label: "Clicks",
      value: formatCompact(clicks),
      description,
    },
    showCpc
      ? {
          id: "avg_cpc",
          icon: Coins,
          label: "Cost per click",
          value: formatCpm(avgCpc, currency),
          description: "In selected range",
        }
      : {
          id: "conversions",
          icon: Target,
          label: "Conversions",
          value: formatNumber(conversions),
          description: "In selected range",
        },
  ];
}
