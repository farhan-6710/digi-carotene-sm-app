import type { GoogleCampaignKpiDef, GoogleCampaignKpiId } from "@/features/growth-and-analytics/types/googleCampaigns";

/** Search share, viewability and video KPIs. */
export const googleReachKpiDefs = {
  search_impression_share: {
    id: "search_impression_share",
    label: "Search impression share",
    phase: 2,
    computed: false,
    renderableToday: true,
    format: "percent",
  },
  search_lost_is_budget: {
    id: "search_lost_is_budget",
    label: "Search lost IS (budget)",
    phase: 2,
    computed: false,
    renderableToday: true,
    format: "percent",
  },
  search_lost_is_rank: {
    id: "search_lost_is_rank",
    label: "Search lost IS (rank)",
    phase: 2,
    computed: false,
    renderableToday: true,
    format: "percent",
  },
  viewability_rate: {
    id: "viewability_rate",
    label: "Viewability rate",
    phase: 4,
    computed: false,
    renderableToday: true,
    format: "percent",
  },
  avg_cpm: {
    id: "avg_cpm",
    label: "Avg. CPM",
    phase: 4,
    computed: false,
    renderableToday: true,
    format: "currency",
  },
  video_views: {
    id: "video_views",
    label: "Video views",
    phase: 4,
    computed: false,
    renderableToday: true,
    format: "compact",
  },
  avg_cpv: {
    id: "avg_cpv",
    label: "Avg. CPV",
    phase: 4,
    computed: false,
    renderableToday: true,
    format: "currency",
  },
  video_quartile: {
    id: "video_quartile",
    label: "Video completion (100%)",
    phase: 4,
    computed: false,
    renderableToday: true,
    format: "percent",
  },
} satisfies Partial<Record<GoogleCampaignKpiId, GoogleCampaignKpiDef>>;
