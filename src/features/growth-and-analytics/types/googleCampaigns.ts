export type GoogleCampaignTypeId =
  | "search"
  | "performance_max"
  | "display"
  | "demand_gen"
  | "video"
  | "shopping"
  | "local_call"
  | "app"
  | "unknown";

/** KPI keys we can show in the UI (Phase 1 synced + computed). */
export type GoogleCampaignKpiId =
  | "impressions"
  | "clicks"
  | "ctr"
  | "spend"
  | "avg_cpc"
  | "conversions"
  | "conversion_value"
  | "cost_per_conversion"
  | "conversion_rate"
  | "roas"
  | "search_impression_share"
  | "search_lost_is_budget"
  | "search_lost_is_rank"
  | "viewability_rate"
  | "avg_cpm"
  | "video_views"
  | "avg_cpv"
  | "video_quartile"
  | "call_count"
  | "call_duration"
  | "direction_requests"
  | "local_shop_visits"
  | "local_website_visits"
  | "local_direction_views"
  | "local_calls"
  | "local_orders"
  | "local_menu_views"
  | "local_other_actions"
  | "quality_score"
  | "installs";

export type GoogleCampaignKpiPhase = 1 | 2 | 3 | 4;

export type GoogleCampaignKpiDef = {
  id: GoogleCampaignKpiId;
  label: string;
  /** Sheet phase — Phase 1 fields are synced/computed today. */
  phase: GoogleCampaignKpiPhase;
  /** true = derive from spend/clicks/impressions/conversions in the app. */
  computed: boolean;
  /**
   * true = we can render a value from synced growth_ad_* campaign rows
   * (or compute it). Call / Quality Score / installs stay false until wired.
   */
  renderableToday: boolean;
  format: "currency" | "percent" | "compact" | "number";
};
