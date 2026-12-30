const sum = (rows, column) => rows.reduce((total, row) => total + row[column], 0);
const twoDecimals = (value) => Number(value.toFixed(2));

// The rows of the days in the period, first and last day included. An empty period keeps every day
export function filterDaysByRange(rows, { from, to }) {
  return rows.filter((row) => (!from || row.metric_date >= from) && (!to || row.metric_date <= to));
}

// The totals of an ad set or ad over its days. CPM and frequency weigh each day by its impressions
export function sumAdDays(days) {
  const impressions = sum(days, "impressions");
  const clicks = sum(days, "clicks");
  const averageByImpressions = (column) => {
    const total = days.reduce((soFar, day) => soFar + day[column] * day.impressions, 0);
    return impressions ? twoDecimals(total / impressions) : 0;
  };

  return {
    spend: sum(days, "spend"),
    impressions,
    reach: sum(days, "reach"),
    clicks,
    conversions: sum(days, "conversions"),
    ctr: impressions ? twoDecimals((clicks / impressions) * 100) : 0,
    cpm: averageByImpressions("cpm"),
    frequency: averageByImpressions("frequency"),
  };
}

// The ad sets or ads with days in the period, most spend first. The name and status come from the ad set or ad itself.
// `kind` is "adset" or "ad", as in the names of the columns
function buildRows(kind, items, days) {
  const idColumn = `${kind}_id`;
  const noName = kind === "adset" ? "Unnamed ad set" : "Unnamed ad";

  const ids = [...new Set(days.map((day) => day[idColumn]))];

  return ids
    .map((id) => {
      const item = items.find((one) => one[idColumn] === id);
      const itemDays = days.filter((day) => day[idColumn] === id);
      return {
        id,
        name: (item ?? itemDays[0])[`${kind}_name`] ?? noName,
        status: item?.status ?? "Active",
        ...sumAdDays(itemDays),
      };
    })
    .sort((a, b) => b.spend - a.spend);
}

const accountFields = ({ account_name, currency_code }) => ({ account_name, currency_code });

// What the campaign page shows for the period. The name and status come from the newest day of all,
// so they stay when the period has no days. `page` is the answer of fetchCampaign
export function buildCampaignView(page, account, range) {
  const days = filterDaysByRange(page.campaign_days, range);
  const newestDay = page.campaign_days[0];
  const spend = sum(days, "spend");
  const impressions = sum(days, "impressions");
  const clicks = sum(days, "clicks");

  return {
    campaign_id: (newestDay ?? page.adset_days[0]).campaign_id,
    name: newestDay?.campaign_name ?? "Campaign",
    status: newestDay?.status ?? "Completed",
    objective: newestDay?.objective ?? null,
    ...accountFields(account),
    spend,
    impressions,
    clicks,
    conversions: sum(days, "conversions"),
    conversion_value: sum(days, "conversion_value"),
    ctr: impressions ? twoDecimals((clicks / impressions) * 100) : 0,
    cpm: impressions ? twoDecimals((spend / impressions) * 1000) : 0,
    dailyRows: days,
    adsetRows: buildRows("adset", page.adsets, filterDaysByRange(page.adset_days, range)),
  };
}

// What the ad set page shows for the period. `page` is the answer of fetchAdset
export function buildAdsetView(page, account, range) {
  const days = filterDaysByRange(page.adset_days, range);
  return {
    ...page.adset,
    name: page.adset.adset_name,
    status: page.adset.status ?? "Active",
    ...accountFields(account),
    ...sumAdDays(days),
    dailyRows: days,
    adRows: buildRows("ad", page.ads, filterDaysByRange(page.ad_days, range)),
  };
}

// What the ad page shows for the period. `page` is the answer of fetchAd
export function buildAdView(page, account, range) {
  const days = filterDaysByRange(page.ad_days, range);
  return {
    ...page.ad,
    name: page.ad.ad_name,
    status: page.ad.status ?? "Active",
    ...accountFields(account),
    ...sumAdDays(days),
    dailyRows: days,
  };
}
