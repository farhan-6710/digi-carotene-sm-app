export const sum = (rows, column) => rows.reduce((total, row) => total + row[column], 0);
const roundTo2 = (value) => Number(value.toFixed(2));

// The totals of some stored days, and what a click and a result cost
export function getDayTotals(days) {
  const spend = sum(days, "spend");
  const impressions = sum(days, "impressions");
  const clicks = sum(days, "clicks");
  const conversions = sum(days, "conversions");

  return {
    days: days.length,
    spend: roundTo2(spend),
    impressions,
    reach: sum(days, "reach"),
    clicks,
    conversions,
    ctr: impressions > 0 ? roundTo2((clicks / impressions) * 100) : 0,
    cpc: clicks > 0 ? roundTo2(spend / clicks) : 0,
    cpa: conversions > 0 ? roundTo2(spend / conversions) : 0,
  };
}

// The newest 7 days. The days must come newest first
export const getRecentDays = (days) =>
  days.slice(0, 7).map((day) => ({
    date: day.metric_date,
    spend: day.spend,
    clicks: day.clicks,
    conversions: day.conversions,
  }));

// The totals of some Instagram posts
export const getPostTotals = (posts) => ({
  reach: sum(posts, "reach"),
  views: sum(posts, "impressions"),
  likes: sum(posts, "likes"),
  comments: sum(posts, "comments"),
  saves: sum(posts, "saves"),
  shares: sum(posts, "shares"),
});
