// The names of the Growth data. QUERY_KEYS includes them, so use them from there
export const GROWTH_QUERY_KEYS = {
  // GROWTH is everything below. After an account changes, all of it loads again
  GROWTH: ["growth"],

  // No client id gives every account the user may see
  ORGANIC_ACCOUNTS: (clientId) => ["growth", "organic-accounts", clientId ?? "all"],
  AD_ACCOUNTS: (clientId) => ["growth", "ad-accounts", clientId ?? "all"],
  INSTAGRAM_PROFILES: ["growth", "instagram-profiles"],

  // CAMPAIGNS holds the days of all campaigns in a period. The other three hold every stored day of one page
  CAMPAIGNS: (adAccountId, from, to) => ["growth", "campaigns", adAccountId, from, to],
  CAMPAIGN: (adAccountId, campaignId) => ["growth", "campaign", adAccountId, campaignId],
  ADSET: (adAccountId, adsetId) => ["growth", "adset", adAccountId, adsetId],
  AD: (adAccountId, adId) => ["growth", "ad", adAccountId, adId],
  ACTIVE_BENCHMARKS: (adAccountId) => ["growth", "active-benchmarks", adAccountId],
};
