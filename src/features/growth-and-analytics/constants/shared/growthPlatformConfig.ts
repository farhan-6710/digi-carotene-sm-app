import type {
  AdAccountKindConfig,
  GrowthAccountSelectorKind,
  GrowthSurfaceId,
  OrganicPlatformConfig,
} from "@/features/growth-and-analytics/types/platformConfig";
import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export const ORGANIC_PLATFORM_CONFIG: Record<
  GrowthPlatform,
  OrganicPlatformConfig
> = {
  instagram: {
    id: "instagram",
    label: "Instagram",
    status: "live",
  },
  facebook: {
    id: "facebook",
    label: "Facebook",
    status: "live",
  },
};

export const AD_ACCOUNT_KIND_CONFIG: Record<
  AdAccountKind,
  AdAccountKindConfig
> = {
  meta_ads: {
    id: "meta_ads",
    label: "Meta",
    status: "live",
    analyticsStatus: "live",
  },
  google_ads: {
    id: "google_ads",
    label: "Google",
    status: "live",
    analyticsStatus: "live",
  },
};

/** Which account selector each Growth surface should present. */
export const GROWTH_SURFACE_ACCOUNT_SELECTOR: Record<
  GrowthSurfaceId,
  GrowthAccountSelectorKind
> = {
  dashboard: "organic",
  content_performance: "organic",
  campaign_analytics: "ads",
  custom_report: "all",
  reports: "all",
  manage_accounts: "none",
};

/** Text color for platform badges in account comboboxes. */
export const ORGANIC_PLATFORM_BADGE_CLASS: Record<GrowthPlatform, string> = {
  instagram: "text-[#E1306C]",
  facebook: "text-[#1877F2]",
};

export const AD_PLATFORM_BADGE_CLASS: Record<AdAccountKind, string> = {
  meta_ads: "text-[#1877F2]",
  google_ads: "text-[#34A853]",
};

export const ORGANIC_PLATFORM_LIST_ORDER: GrowthPlatform[] = [
  "instagram",
  "facebook",
];

export const AD_PLATFORM_LIST_ORDER: AdAccountKind[] = [
  "meta_ads",
  "google_ads",
];
