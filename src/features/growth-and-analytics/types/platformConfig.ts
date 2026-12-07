import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";

/** Organic social platforms stored on `growth_organic_accounts.platform`. */
export type OrganicPlatformStatus = "live" | "coming_soon";

export type OrganicPlatformConfig = {
  id: GrowthPlatform;
  label: string;
  status: OrganicPlatformStatus;
};

/**
 * Ad account kinds stored on `growth_ad_accounts.platform`.
 * Connect + Campaign Analytics are live for Meta and Google.
 */
export type AdAccountKindConfig = {
  id: AdAccountKind;
  label: string;
  /** Connect + store credentials. */
  status: OrganicPlatformStatus;
  /** Campaign Analytics charts/tables for this kind. */
  analyticsStatus: OrganicPlatformStatus;
};

export type OrganicDashboardMode = "live" | "coming_soon";
