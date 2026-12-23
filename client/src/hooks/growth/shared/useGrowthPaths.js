import { useContext, useMemo } from "react";

import { GROWTH_AD_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { GrowthPortalContext } from "@/providers/growthPortalContext";

// The addresses of the Growth pages in this portal: team or client
export function useGrowthPaths() {
  const { basePath, canManageAccounts } = useContext(GrowthPortalContext);

  return useMemo(() => {
    const campaignsPath = `${basePath}/campaigns`;
    const contentPath = `${basePath}/content-performance`;
    const withAdAccount = (path, adAccountId) =>
      adAccountId ? `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}` : path;

    const campaignPath = (campaignId) => `${campaignsPath}/${campaignId}`;
    const adsetPath = (campaignId, adsetId) => `${campaignPath(campaignId)}/adsets/${adsetId}`;
    const adPath = (campaignId, adsetId, adId) => `${adsetPath(campaignId, adsetId)}/ads/${adId}`;

    return {
      canManageAccounts,
      manageAccountsPath: `${basePath}/manage-accounts`,
      contentPerformancePath: contentPath,
      buildPostDetailPath: (postId) => `${contentPath}/posts/${postId}`,
      buildCampaignAnalyticsPath: (adAccountId) => withAdAccount(campaignsPath, adAccountId),
      buildCampaignDetailPath: (campaignId, adAccountId) => withAdAccount(campaignPath(campaignId), adAccountId),
      // tab: "learning", "changes", "alerts", "structure" or "settings"
      buildCampaignTabPath: (campaignId, tab, adAccountId) =>
        withAdAccount(`${campaignPath(campaignId)}/${tab}`, adAccountId),
      buildAdsetDetailPath: (campaignId, adsetId, adAccountId) =>
        withAdAccount(adsetPath(campaignId, adsetId), adAccountId),
      buildAdsetLearningPath: (campaignId, adsetId, adAccountId) =>
        withAdAccount(`${adsetPath(campaignId, adsetId)}/learning`, adAccountId),
      buildAdDetailPath: (campaignId, adsetId, adId, adAccountId) =>
        withAdAccount(adPath(campaignId, adsetId, adId), adAccountId),
      buildAdLearningPath: (campaignId, adsetId, adId, adAccountId) =>
        withAdAccount(`${adPath(campaignId, adsetId, adId)}/learning`, adAccountId),
    };
  }, [basePath, canManageAccounts]);
}
