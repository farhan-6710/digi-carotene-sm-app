import { useContext, useMemo } from "react";

import { GROWTH_AD_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { CONNECTED_ACCOUNTS_PATH } from "@/constants/routes/settingsRoutes";
import { usePermission } from "@/hooks/shared/usePermission";
import { GrowthPortalContext } from "@/providers/growthPortalContext";

// The addresses of the social media and ads pages in this portal: team or client
export function useGrowthPaths() {
  const portal = useContext(GrowthPortalContext);
  const { paths } = portal;
  // Only in the team portal, and only with a role that connects accounts
  const canManageAccounts = usePermission().can("results.create") && portal.canManageAccounts;

  return useMemo(() => {
    const { postsPath, adsPath } = paths;
    const withAdAccount = (path, adAccountId) =>
      adAccountId ? `${path}?${GROWTH_AD_ACCOUNT_PARAM}=${adAccountId}` : path;

    const campaignPath = (campaignId) => `${adsPath}/${campaignId}`;
    const adsetPath = (campaignId, adsetId) => `${campaignPath(campaignId)}/adsets/${adsetId}`;
    const adPath = (campaignId, adsetId, adId) => `${adsetPath(campaignId, adsetId)}/ads/${adId}`;

    return {
      canManageAccounts,
      connectedAccountsPath: CONNECTED_ACCOUNTS_PATH,
      postsPath,
      buildPostDetailPath: (postId) => `${postsPath}/${postId}`,
      buildAdsPath: (adAccountId) => withAdAccount(adsPath, adAccountId),
      buildCampaignDetailPath: (campaignId, adAccountId) => withAdAccount(campaignPath(campaignId), adAccountId),
      buildCampaignLearningPath: (campaignId, adAccountId) =>
        withAdAccount(`${campaignPath(campaignId)}/learning`, adAccountId),
      buildAdsetDetailPath: (campaignId, adsetId, adAccountId) =>
        withAdAccount(adsetPath(campaignId, adsetId), adAccountId),
      buildAdsetLearningPath: (campaignId, adsetId, adAccountId) =>
        withAdAccount(`${adsetPath(campaignId, adsetId)}/learning`, adAccountId),
      buildAdDetailPath: (campaignId, adsetId, adId, adAccountId) =>
        withAdAccount(adPath(campaignId, adsetId, adId), adAccountId),
      buildAdLearningPath: (campaignId, adsetId, adId, adAccountId) =>
        withAdAccount(`${adPath(campaignId, adsetId, adId)}/learning`, adAccountId),
    };
  }, [paths, canManageAccounts]);
}
