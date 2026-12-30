// The names of the results data. QUERY_KEYS includes them, so use them from there
export const RESULTS_QUERY_KEYS = {
  // RESULTS is everything below. After an account changes, all of it loads again
  RESULTS: ["results"],

  // No client id gives every account the user may see
  ORGANIC_ACCOUNTS: (clientId) => ["results", "organic-accounts", clientId ?? "all"],
  AD_ACCOUNTS: (clientId) => ["results", "ad-accounts", clientId ?? "all"],

  // Posts and followers belong to an Instagram profile, not to the account. No period means every stored day
  INSTAGRAM_PROFILES: ["results", "instagram-profiles"],
  INSTAGRAM_POSTS: (profileId, from, to) => ["results", "instagram-posts", profileId, from, to],
  INSTAGRAM_POST: (postId) => ["results", "instagram-post", postId],
  INSTAGRAM_FOLLOWERS: (profileId, from, to) => ["results", "instagram-followers", profileId, from, to],

  // Asked from Meta each time. `breakdowns` is such as "age,gender"
  FACEBOOK_NUMBERS: (accountId, from, to) => ["results", "facebook-numbers", accountId, from, to],
  AD_BREAKDOWN: (adAccountId, level, itemId, breakdowns, from, to) =>
    ["results", "ad-breakdown", adAccountId, level, itemId, breakdowns, from, to],

  // CAMPAIGNS holds the days of all campaigns in a period. The other three hold every stored day of one page
  CAMPAIGNS: (adAccountId, from, to) => ["results", "campaigns", adAccountId, from, to],
  CAMPAIGN: (adAccountId, campaignId) => ["results", "campaign", adAccountId, campaignId],
  ADSET: (adAccountId, adsetId) => ["results", "adset", adAccountId, adsetId],
  AD: (adAccountId, adId) => ["results", "ad", adAccountId, adId],

  // One account of a client report
  REPORT_SECTION: (accountId, from, to) => ["results", "report-section", accountId, from, to],

  // `level` is "campaign", "adset" or "ad", and the item is that campaign, ad set or ad.
  // ACTIVE_BENCHMARKS holds those of all campaigns, for the campaign list
  LEARNING: (adAccountId, level, itemId) => ["results", "learning", adAccountId, level, itemId],
  BENCHMARKS: (adAccountId, level, itemId) => ["results", "benchmarks", adAccountId, level, itemId],
  ACTIVE_BENCHMARKS: (adAccountId) => ["results", "active-benchmarks", adAccountId],
};
