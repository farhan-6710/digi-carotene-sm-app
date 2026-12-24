import { buildAdsetRows } from "@/utils/growth/campaigns/adHierarchyMetrics";
import { filterDaysByRange } from "@/utils/growth/campaigns/filterDaysByRange";

// Columns that add up over the days
const SUMMED = ["spend", "impressions", "clicks", "conversions", "conversion_value"];

const sumColumn = (days, column) => days.reduce((sum, day) => sum + day[column], 0);

// What the campaign page shows for the period. The name and status come from the newest day of all,
// so they stay when the period has no days. `page` is the answer of fetchCampaign
export function buildGrowthCampaignDetailView(page, account, range) {
  const days = filterDaysByRange(page.campaign_days, range);
  const newestDay = page.campaign_days[0];
  const totals = Object.fromEntries(SUMMED.map((column) => [column, sumColumn(days, column)]));
  const { spend, impressions, clicks } = totals;

  return {
    campaign_id: (newestDay ?? page.adset_days[0]).campaign_id,
    name: newestDay?.campaign_name ?? "Campaign",
    status: newestDay?.status ?? "Completed",
    objective: newestDay?.objective ?? null,
    account_name: account.account_name,
    currency_code: account.currency_code,
    ...totals,
    ctr: impressions ? Number(((clicks / impressions) * 100).toFixed(2)) : 0,
    cpm: impressions > 0 ? Number(((spend / impressions) * 1000).toFixed(2)) : 0,
    dailyRows: days,
    adsetRows: buildAdsetRows(page.adsets, filterDaysByRange(page.adset_days, range)),
  };
}
