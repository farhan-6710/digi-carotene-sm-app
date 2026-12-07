import {
  AD_ACCOUNT_KIND_CONFIG,
  ORGANIC_PLATFORM_CONFIG,
} from "@/features/growth-and-analytics/constants/shared/growthPlatformConfig";
import type { OrganicDashboardMode } from "@/features/growth-and-analytics/types/platformConfig";
import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export function adAccountKindLabel(kind: AdAccountKind): string {
  return AD_ACCOUNT_KIND_CONFIG[kind].label;
}

export function isAdAccountKindReady(kind: AdAccountKind): boolean {
  return AD_ACCOUNT_KIND_CONFIG[kind].status === "live";
}

export function isAdAnalyticsReady(kind: AdAccountKind): boolean {
  return AD_ACCOUNT_KIND_CONFIG[kind].analyticsStatus === "live";
}

export function isOrganicPlatformReady(platform: GrowthPlatform): boolean {
  return ORGANIC_PLATFORM_CONFIG[platform].status === "live";
}

export function getOrganicDashboardMode(
  platform: GrowthPlatform | null | undefined,
): OrganicDashboardMode {
  if (!platform) return "coming_soon";
  return isOrganicPlatformReady(platform) ? "live" : "coming_soon";
}

export function organicPlatformLabel(platform: GrowthPlatform): string {
  return ORGANIC_PLATFORM_CONFIG[platform].label;
}
