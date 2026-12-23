import { CircleAlert, MousePointerClick, Target, Wallet, Coins } from "lucide-react";

import {
  formatCompact,
  formatConversions,
  formatCpm,
  formatCurrency,
  formatPercent,
} from "@/utils/growth/shared/formatters";

// The headline numbers of an ad account, a campaign, an ad set or an ad: what was spent and what it brought.
// spentNote: the small text next to what was spent
export function buildAdNumberCards({ spend, impressions, clicks, conversions }, currencyCode, spentNote) {
  return [
    { id: "spent", icon: Wallet, label: "Spent", value: formatCurrency(spend, currencyCode), description: spentNote },
    {
      id: "conversions",
      icon: Target,
      label: "Conversions",
      value: formatConversions(conversions),
      description: "leads, sales or other results",
    },
    {
      id: "cost_per_conversion",
      icon: Coins,
      label: "Cost per conversion",
      value: conversions > 0 ? formatCpm(spend / conversions, currencyCode) : "—",
      description: clicks > 0 ? `${formatCpm(spend / clicks, currencyCode)} for each click` : "no clicks yet",
    },
    {
      id: "ctr",
      icon: MousePointerClick,
      label: "Click rate (CTR)",
      value: formatPercent(impressions > 0 ? (clicks / impressions) * 100 : 0),
      description: `${formatCompact(clicks)} clicks, shown ${formatCompact(impressions)} times`,
    },
  ];
}

// An active campaign that is far behind its benchmark
export const needsAttention = (campaign) => campaign.status === "Active" && campaign.gapStatus === "off_track";

// The card that shows only the campaigns that need attention, and all of them after a second click
export function buildAttentionCard(campaigns, href, isActive) {
  const count = campaigns.filter(needsAttention).length;

  return {
    id: "attention",
    icon: CircleAlert,
    label: "Need attention",
    value: String(count),
    description: count > 0 ? "active and far behind" : "no active campaign is far behind",
    href: count > 0 || isActive ? href : null,
    isActive,
  };
}
