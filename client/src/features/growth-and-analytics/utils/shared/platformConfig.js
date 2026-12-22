import {
  AD_ACCOUNT_KIND_CONFIG,
  ORGANIC_PLATFORM_CONFIG,
} from "@/features/growth-and-analytics/constants/shared/growthPlatformConfig";

export function adAccountKindLabel(kind) {
  return AD_ACCOUNT_KIND_CONFIG[kind].label;
}

export function isAdAccountKindReady(kind) {
  return AD_ACCOUNT_KIND_CONFIG[kind].status === "live";
}

export function isAdAnalyticsReady(kind) {
  return AD_ACCOUNT_KIND_CONFIG[kind].analyticsStatus === "live";
}

export function isOrganicPlatformReady(platform) {
  return ORGANIC_PLATFORM_CONFIG[platform].status === "live";
}

export function getOrganicDashboardMode(platform) {
  if (!platform) return "coming_soon";
  return isOrganicPlatformReady(platform) ? "live" : "coming_soon";
}

export function organicPlatformLabel(platform) {
  return ORGANIC_PLATFORM_CONFIG[platform].label;
}
