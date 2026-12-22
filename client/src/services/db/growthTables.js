/** Growth (Meta + Google) tables. */
export const GROWTH_TABLES = {
  GROWTH_ORGANIC_ACCOUNTS: {
    TABLE: "growth_organic_accounts",
    SELECT:
      "id, platform, account_name, account_id, followers, profile_picture, is_active, client_id, last_synced_at, created_at",
  },
  GROWTH_ORGANIC_PROFILES: {
    TABLE: "growth_organic_profiles",
    SELECT:
      "id, instagram_id, username, followers_count, organic_account_id, created_at",
  },
  GROWTH_ORGANIC_POSTS_METRICS: {
    TABLE: "growth_organic_posts_metrics",
  },
  GROWTH_ORGANIC_DAILY_FOLLOWERS: {
    TABLE: "growth_organic_daily_followers",
  },
  GROWTH_AD_ACCOUNTS: {
    TABLE: "growth_ad_accounts",
    SELECT:
      "id, client_id, client_name, account_name, ad_account_id, currency_code, platform, manager_id, last_synced_at, created_at",
  },
  GROWTH_AD_CAMPAIGN_DAILY_METRICS: {
    TABLE: "growth_ad_campaign_daily_metrics",
  },
  GROWTH_AD_ADSETS: {
    TABLE: "growth_ad_adsets",
  },
  GROWTH_AD_ADSET_DAILY_METRICS: {
    TABLE: "growth_ad_adset_daily_metrics",
  },
  GROWTH_AD_AD: {
    TABLE: "growth_ad_ad",
  },
  GROWTH_AD_DAILY_METRICS: {
    TABLE: "growth_ad_daily_metrics",
  },
};
