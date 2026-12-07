import { useContext, useMemo } from "react";

import { GROWTH_AD_ACCOUNT_PARAM } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { GrowthPortalContext } from "@/features/growth-and-analytics/providers/growthPortalContext";

export function useGrowthPortal() {
  return useContext(GrowthPortalContext);
}

/** Path helpers for the current portal (team or client). */
export function useGrowthPaths() {
  const { basePath, canManageAccounts } = useGrowthPortal();

  return useMemo(() => {
    return {
      basePath,
      canManageAccounts,
      manageAccountsPath: `${basePath}/manage-accounts`,
      campaignAnalyticsPath: `${basePath}/campaigns`,
      contentPerformancePath: `${basePath}/content-performance`,
      buildPostDetailPath: (postId: string) =>
        `${basePath}/content-performance/posts/${postId}`,
      buildCampaignDetailPath: (campaignId: string, adAccountId?: string) => {
        const path = `${basePath}/campaigns/${campaignId}`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignLearningPath: (campaignId: string, adAccountId?: string) => {
        const path = `${basePath}/campaigns/${campaignId}/learning`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignChangesPath: (campaignId: string, adAccountId?: string) => {
        const path = `${basePath}/campaigns/${campaignId}/changes`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignAlertsPath: (campaignId: string, adAccountId?: string) => {
        const path = `${basePath}/campaigns/${campaignId}/alerts`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignStructurePath: (campaignId: string, adAccountId?: string) => {
        const path = `${basePath}/campaigns/${campaignId}/structure`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignSettingsPath: (campaignId: string, adAccountId?: string) => {
        const path = `${basePath}/campaigns/${campaignId}/settings`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildAdsetDetailPath: (
        campaignId: string,
        adsetId: string,
        adAccountId?: string,
      ) => {
        const path = `${basePath}/campaigns/${campaignId}/adsets/${adsetId}`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildAdsetLearningPath: (
        campaignId: string,
        adsetId: string,
        adAccountId?: string,
      ) => {
        const path = `${basePath}/campaigns/${campaignId}/adsets/${adsetId}/learning`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildAdDetailPath: (
        campaignId: string,
        adsetId: string,
        adId: string,
        adAccountId?: string,
      ) => {
        const path = `${basePath}/campaigns/${campaignId}/adsets/${adsetId}/ads/${adId}`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildAdLearningPath: (
        campaignId: string,
        adsetId: string,
        adId: string,
        adAccountId?: string,
      ) => {
        const path = `${basePath}/campaigns/${campaignId}/adsets/${adsetId}/ads/${adId}/learning`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
    };
  }, [basePath, canManageAccounts]);
}
