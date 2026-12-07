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
    SELECT:
      "id, account_id, post_id, caption, media_type, created_at, reach, impressions, likes, comments, saves, shares, reposts, post_thumbnail",
  },
  GROWTH_ORGANIC_DAILY_FOLLOWERS: {
    TABLE: "growth_organic_daily_followers",
    SELECT: "date, followers_gained",
  },
  GROWTH_AD_ACCOUNTS: {
    TABLE: "growth_ad_accounts",
    SELECT:
      "id, client_id, client_name, account_name, ad_account_id, currency_code, platform, manager_id, last_synced_at, created_at",
  },
  GROWTH_JOB_RUNS: {
    TABLE: "growth_job_runs",
    SELECT: "id, job, started_at, finished_at, status, error, meta, created_at",
  },
  CAMPAIGN_SETTINGS_SNAPSHOTS: {
    TABLE: "campaign_settings_snapshots",
    SELECT:
      "id, ad_account_id, campaign_id, snapshot_date, settings, created_at, updated_at",
  },
  CAMPAIGN_KPI_CONFIG: {
    TABLE: "campaign_kpi_config",
    SELECT:
      "id, ad_account_id, campaign_id, primary_kpi, primary_direction, secondary_kpis, min_results, qualified_call_seconds, last_goal_change_at, created_at, updated_at",
  },
  CAMPAIGN_BENCHMARKS: {
    TABLE: "campaign_benchmarks",
    SELECT:
      "id, ad_account_id, campaign_id, platform, mode, method, window_days, lookback_days, min_results, values, locked_kpis, edited_kpis, best_windows, eligible_windows, excluded, attribution_setting, currency, reason, agreed_with, agreed_on, status, auto_advance, suggest_updates, needs_review, created_by, approved_by, approved_at, superseded_at, new_best_dismissed_until, created_at, updated_at",
  },
  ADSET_KPI_CONFIG: {
    TABLE: "adset_kpi_config",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, primary_kpi, primary_direction, secondary_kpis, min_results, qualified_call_seconds, last_goal_change_at, created_at, updated_at",
  },
  ADSET_BENCHMARKS: {
    TABLE: "adset_benchmarks",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, platform, mode, method, window_days, lookback_days, min_results, values, locked_kpis, edited_kpis, best_windows, eligible_windows, excluded, attribution_setting, currency, reason, agreed_with, agreed_on, status, auto_advance, suggest_updates, needs_review, created_by, approved_by, approved_at, superseded_at, new_best_dismissed_until, created_at, updated_at",
  },
  CURRENCIES: {
    TABLE: "currencies",
    SELECT: "code, name, symbol",
  },
  GROWTH_AD_CAMPAIGN_DAILY_METRICS: {
    TABLE: "growth_ad_campaign_daily_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, campaign_name, status, objective, metric_date, spend, impressions, reach, clicks, cpm, frequency, conversions, conversion_value, search_impression_share, search_budget_lost_impression_share, search_rank_lost_impression_share, active_view_viewability, video_views, average_cpv, video_quartile_p25_rate, video_quartile_p50_rate, video_quartile_p75_rate, video_quartile_p100_rate, local_shop_visits, local_website_visits, local_direction_views, local_calls, local_orders, local_menu_views, local_other_actions",
  },
  GROWTH_AD_ASSET_GROUP_DAILY_METRICS: {
    TABLE: "growth_ad_asset_group_daily_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, asset_group_id, asset_group_name, metric_date, ad_network_type, spend, impressions, clicks, conversions, conversion_value",
  },
  GROWTH_AD_CALL_METRICS: {
    TABLE: "growth_ad_call_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, call_resource_name, start_call_at, end_call_at, call_duration_seconds, call_status, caller_area_code, caller_country_code, call_tracking_display_location, metric_date",
  },
  GROWTH_AD_ADSETS: {
    TABLE: "growth_ad_adsets",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, adset_name, status, performance_goal, location_summary, age_summary, custom_targeting_summary, detailed_targeting_summary, placements_summary",
  },
  GROWTH_AD_ADSET_DAILY_METRICS: {
    TABLE: "growth_ad_adset_daily_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, adset_name, metric_date, spend, impressions, reach, clicks, cpm, frequency, conversions",
  },
  GROWTH_AD_AD: {
    TABLE: "growth_ad_ad",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, ad_id, ad_name, status, thumbnail_url, primary_text, headline",
  },
  GROWTH_AD_DAILY_METRICS: {
    TABLE: "growth_ad_daily_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, ad_id, ad_name, metric_date, spend, impressions, reach, clicks, cpm, frequency, conversions",
  },
} as const;
