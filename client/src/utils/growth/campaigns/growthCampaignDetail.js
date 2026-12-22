import { buildAdsetRows } from "@/utils/growth/campaigns/adHierarchyMetrics";
import { filterDaysByRange } from "@/utils/growth/campaigns/filterDaysByRange";

// Columns that add up over the days
const SUMMED = [
  "spend", "impressions", "clicks", "conversions", "conversion_value", "video_views",
  "local_shop_visits", "local_website_visits", "local_direction_views", "local_calls",
  "local_orders", "local_menu_views", "local_other_actions",
];

// Columns that show their average. Google leaves out the days it does not know
const AVERAGED = [
  "search_impression_share", "search_budget_lost_impression_share", "search_rank_lost_impression_share",
  "active_view_viewability", "average_cpv", "video_quartile_p25_rate", "video_quartile_p50_rate",
  "video_quartile_p75_rate", "video_quartile_p100_rate",
];

const sumColumn = (days, column) => days.reduce((sum, day) => sum + day[column], 0);

function averageColumn(days, column) {
  const known = days.filter((day) => day[column] !== null);
  return known.length === 0 ? null : sumColumn(known, column) / known.length;
}

// What the campaign page shows for the period. The name and status come from the newest day of all,
// so they stay when the period has no days. `page` is the answer of fetchCampaign
export function buildGrowthCampaignDetailView(page, account, range) {
  const days = filterDaysByRange(page.campaign_days, range);
  const newestDay = page.campaign_days[0];
  const totals = Object.fromEntries(SUMMED.map((column) => [column, sumColumn(days, column)]));
  const averages = Object.fromEntries(AVERAGED.map((column) => [column, averageColumn(days, column)]));
  const { spend, impressions, clicks } = totals;

  return {
    campaign_id: (newestDay ?? page.adset_days[0]).campaign_id,
    campaign_name: newestDay?.campaign_name ?? "Campaign",
    status: newestDay?.status ?? "Completed",
    objective: newestDay?.objective ?? null,
    account_name: account.account_name,
    currency_code: account.currency_code,
    ...totals,
    ...averages,
    ctr: impressions ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
    cpm: impressions > 0 ? Number(((spend / impressions) * 1000).toFixed(2)) : 0,
    dailyRows: days,
    adsetRows: buildAdsetRows(page.adsets, filterDaysByRange(page.adset_days, range)),
  };
}
