import { useContext, useMemo } from "react";

import { GROWTH_AD_ACCOUNT_PARAM } from "@/features/growth-and-analytics/constants/shared/growthUrlParams";
import { GrowthPortalContext } from "@/features/growth-and-analytics/providers/growthPortalContext";

function useGrowthPortal() {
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
      buildPostDetailPath: (postId) =>
        `${basePath}/content-performance/posts/${postId}`,
      buildCampaignDetailPath: (campaignId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignLearningPath: (campaignId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}/learning`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignChangesPath: (campaignId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}/changes`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignAlertsPath: (campaignId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}/alerts`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignStructurePath: (campaignId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}/structure`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildCampaignSettingsPath: (campaignId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}/settings`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildAdsetDetailPath: (campaignId, adsetId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}/adsets/${adsetId}`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildAdsetLearningPath: (campaignId, adsetId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}/adsets/${adsetId}/learning`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildAdDetailPath: (campaignId, adsetId, adId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}/adsets/${adsetId}/ads/${adId}`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
      buildAdLearningPath: (campaignId, adsetId, adId, adAccountId) => {
        const path = `${basePath}/campaigns/${campaignId}/adsets/${adsetId}/ads/${adId}/learning`;
        if (!adAccountId) return path;
        return `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}`;
      },
    };
  }, [basePath, canManageAccounts]);
}
