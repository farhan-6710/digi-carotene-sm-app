// The names of the Growth data. QUERY_KEYS includes them, so use them from there
export const RESULTS_QUERY_KEYS = {
  // GROWTH is everything below. After an account changes, all of it loads again
  GROWTH: ["growth"],

  // No client id gives every account the user may see
  ORGANIC_ACCOUNTS: (clientId) => ["growth", "organic-accounts", clientId ?? "all"],
  AD_ACCOUNTS: (clientId) => ["growth", "ad-accounts", clientId ?? "all"],

  // Posts and followers belong to an Instagram profile, not to the account. No period means every stored day
  INSTAGRAM_PROFILES: ["growth", "instagram-profiles"],
  INSTAGRAM_POSTS: (profileId, from, to) => ["growth", "instagram-posts", profileId, from, to],
  INSTAGRAM_POST: (postId) => ["growth", "instagram-post", postId],
  INSTAGRAM_FOLLOWERS: (profileId, from, to) => ["growth", "instagram-followers", profileId, from, to],

  // Asked from Meta each time. `breakdowns` is such as "age,gender"
  FACEBOOK_NUMBERS: (accountId, from, to) => ["growth", "facebook-numbers", accountId, from, to],
  AD_BREAKDOWN: (adAccountId, level, itemId, breakdowns, from, to) =>
    ["growth", "ad-breakdown", adAccountId, level, itemId, breakdowns, from, to],

  // CAMPAIGNS holds the days of all campaigns in a period. The other three hold every stored day of one page
  CAMPAIGNS: (adAccountId, from, to) => ["growth", "campaigns", adAccountId, from, to],
  CAMPAIGN: (adAccountId, campaignId) => ["growth", "campaign", adAccountId, campaignId],
  ADSET: (adAccountId, adsetId) => ["growth", "adset", adAccountId, adsetId],
  AD: (adAccountId, adId) => ["growth", "ad", adAccountId, adId],

  // One account of a client report
  REPORT_SECTION: (accountId, from, to) => ["growth", "report-section", accountId, from, to],

  // `level` is "campaign", "adset" or "ad", and the item is that campaign, ad set or ad.
  // ACTIVE_BENCHMARKS holds those of all campaigns, for the campaign list
  LEARNING: (adAccountId, level, itemId) => ["growth", "learning", adAccountId, level, itemId],
  BENCHMARKS: (adAccountId, level, itemId) => ["growth", "benchmarks", adAccountId, level, itemId],
  ACTIVE_BENCHMARKS: (adAccountId) => ["growth", "active-benchmarks", adAccountId],
};
