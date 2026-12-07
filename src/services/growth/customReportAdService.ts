import type { AdAccount } from "@/features/growth-and-analytics/types/accounts";
import type {
  CustomReportAccountSection,
  CustomReportSectionStat,
} from "@/features/growth-and-analytics/types/customReport";
import { buildCampaignStatCards } from "@/features/growth-and-analytics/utils/campaigns/campaignStatCards";
import {
  pushIfPositive,
  pushStat,
  sumCampaignRows,
} from "@/features/growth-and-analytics/utils/reports/customReportStats";
import {
  formatCompact,
  formatCpm,
  formatCurrency,
  formatFrequency,
  formatPercent,
} from "@/features/growth-and-analytics/utils/shared/formatters";
import { adAccountKindLabel } from "@/features/growth-and-analytics/utils/shared/platformConfig";
import { fetchAdCampaignMetricsForAccount } from "@/services/growth/adCampaignMetricsService";

export async function buildAdSection(
  account: AdAccount,
  from: string,
  to: string,
): Promise<CustomReportAccountSection> {
  // Same API + date filter as Campaign Analytics.
  const rows = await fetchAdCampaignMetricsForAccount(account.id, {
    from,
    to,
  });
  const currency = account.currencyCode || "INR";
  const stats: CustomReportSectionStat[] = [];

  if (rows.length === 0) {
    return {
      accountId: account.id,
      accountName: account.accountName,
      platformLabel: `${adAccountKindLabel(account.platform)} · ${account.clientName}`,
      kind: "ad",
      stats,
      topPosts: [],
      note: "No campaign daily metrics in this date range (same filter as Campaign Analytics).",
    };
  }

  // Core KPIs match Campaign Analytics stat cards.
  for (const card of buildCampaignStatCards(
    rows,
    currency,
    account.platform,
  )) {
    pushStat(stats, card.label, card.value);
  }

  const totals = sumCampaignRows(rows);
  const ctr =
    totals.impressions > 0
      ? (totals.clicks / totals.impressions) * 100
      : 0;
  const cpc = totals.clicks > 0 ? totals.spend / totals.clicks : 0;
  const cpm =
    totals.impressions > 0
      ? (totals.spend / totals.impressions) * 1000
      : 0;
  const frequency =
    totals.reach > 0 ? totals.impressions / totals.reach : 0;

  pushStat(stats, "Reach", formatCompact(totals.reach));
  pushStat(stats, "CTR", formatPercent(ctr));
  if (account.platform !== "google_ads") {
    pushStat(stats, "CPC", formatCpm(cpc, currency));
  }
  pushStat(stats, "CPM", formatCpm(cpm, currency));
  pushStat(stats, "Frequency", formatFrequency(frequency));
  pushIfPositive(
    stats,
    "Conversion value",
    totals.conversionValue,
    (n) => formatCurrency(n, currency),
  );
  pushIfPositive(stats, "Video views", totals.videoViews);
  pushIfPositive(stats, "Shop visits", totals.localShopVisits);
  pushIfPositive(stats, "Website visits", totals.localWebsiteVisits);
  pushIfPositive(stats, "Direction views", totals.localDirectionViews);
  pushIfPositive(stats, "Calls", totals.localCalls);
  pushIfPositive(stats, "Orders", totals.localOrders);
  pushIfPositive(stats, "Menu views", totals.localMenuViews);
  pushIfPositive(stats, "Other local actions", totals.localOtherActions);

  return {
    accountId: account.id,
    accountName: account.accountName,
    platformLabel: `${adAccountKindLabel(account.platform)} · ${account.clientName}`,
    kind: "ad",
    stats,
    topPosts: [],
  };
}
