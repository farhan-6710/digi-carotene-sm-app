import { buildAdRows, sumAdDays } from "@/utils/growth/campaigns/adHierarchyMetrics";
import { filterDaysByRange } from "@/utils/growth/campaigns/filterDaysByRange";

// What the ad set page shows for the period. `page` is the answer of fetchAdset
export function buildGrowthAdsetDetailView(page, account, range) {
  return {
    ...page.adset,
    status: page.adset.status ?? "Active",
    account_name: account.account_name,
    currency_code: account.currency_code,
    ...sumAdDays(filterDaysByRange(page.adset_days, range)),
    adRows: buildAdRows(page.ads, filterDaysByRange(page.ad_days, range)),
  };
}

// What the ad page shows for the period. `page` is the answer of fetchAd
export function buildGrowthAdDetailView(page, account, range) {
  const days = filterDaysByRange(page.ad_days, range);

  return {
    ...page.ad,
    status: page.ad.status ?? "Active",
    account_name: account.account_name,
    currency_code: account.currency_code,
    ...sumAdDays(days),
    dailyRows: days,
  };
}
