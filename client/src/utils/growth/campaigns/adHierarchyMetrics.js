const sum = (rows, getValue) => rows.reduce((total, row) => total + getValue(row), 0);
const twoDecimals = (value) => Number(value.toFixed(2));

// The totals of an ad set or ad over its days. CPM and frequency weigh each day by its impressions
export function sumAdDays(rows) {
  const impressions = sum(rows, (row) => row.impressions);
  const clicks = sum(rows, (row) => row.clicks);
  const cpmWeighted = sum(rows, (row) => row.cpm * row.impressions);
  const frequencyWeighted = sum(rows, (row) => row.frequency * row.impressions);

  return {
    spend: sum(rows, (row) => row.spend),
    impressions,
    reach: sum(rows, (row) => row.reach),
    clicks,
    conversions: sum(rows, (row) => row.conversions),
    ctr: impressions ? twoDecimals((clicks / impressions) * 100) : 0,
    cpm: impressions ? twoDecimals(cpmWeighted / impressions) : 0,
    frequency: impressions ? twoDecimals(frequencyWeighted / impressions) : 0,
  };
}

const bySpend = (a, b) => b.spend - a.spend;

// The ad sets with days in the period, most spend first. The name and status come from the ad set itself
export function buildAdsetRows(adsets, days) {
  const ids = [...new Set(days.map((day) => day.adset_id))];

  return ids
    .map((id) => {
      const adset = adsets.find((one) => one.adset_id === id);
      const adsetDays = days.filter((day) => day.adset_id === id);
      return {
        id,
        name: (adset ?? adsetDays[0]).adset_name ?? "Unnamed ad set",
        status: adset?.status ?? "Active",
        ...sumAdDays(adsetDays),
      };
    })
    .sort(bySpend);
}

// The ads with days in the period, most spend first. The name and status come from the ad itself
export function buildAdRows(ads, days) {
  const ids = [...new Set(days.map((day) => day.ad_id))];

  return ids
    .map((id) => {
      const ad = ads.find((one) => one.ad_id === id);
      const adDays = days.filter((day) => day.ad_id === id);
      return {
        id,
        name: (ad ?? adDays[0]).ad_name ?? "Unnamed ad",
        status: ad?.status ?? "Active",
        ...sumAdDays(adDays),
      };
    })
    .sort(bySpend);
}
