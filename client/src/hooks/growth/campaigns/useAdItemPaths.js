import { useParams } from "react-router";

import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";

// The open campaign, ad set or ad: its id, what it is called, and the addresses around it.
// `level` is "campaign", "adset" or "ad". Google calls an ad set an ad group
export function useAdItemPaths(level) {
  const { campaignId, adsetId, adId } = useParams();
  const { accountId, activeAccount } = useGrowthSelectedAdAccount();
  const paths = useGrowthPaths();
  const adsetLabel = activeAccount?.platform === "google_ads" ? "ad group" : "ad set";

  const campaignPath = paths.buildCampaignDetailPath(campaignId, accountId);
  const adsetPath = paths.buildAdsetDetailPath(campaignId, adsetId, accountId);

  if (level === "campaign") {
    return {
      itemId: campaignId,
      label: "campaign",
      back: { to: paths.buildAdsPath(accountId), label: "Back to ads" },
      overviewPath: campaignPath,
      learningPath: paths.buildCampaignLearningPath(campaignId, accountId),
      buildSiblingPath: (id) => paths.buildCampaignDetailPath(id, accountId),
    };
  }

  if (level === "adset") {
    return {
      itemId: adsetId,
      label: adsetLabel,
      back: { to: campaignPath, label: "Back to campaign" },
      overviewPath: adsetPath,
      learningPath: paths.buildAdsetLearningPath(campaignId, adsetId, accountId),
      buildSiblingPath: (id) => paths.buildAdsetDetailPath(campaignId, id, accountId),
    };
  }

  return {
    itemId: adId,
    label: "ad",
    back: { to: adsetPath, label: `Back to ${adsetLabel}` },
    overviewPath: paths.buildAdDetailPath(campaignId, adsetId, adId, accountId),
    learningPath: paths.buildAdLearningPath(campaignId, adsetId, adId, accountId),
    buildSiblingPath: (id) => paths.buildAdDetailPath(campaignId, adsetId, id, accountId),
  };
}
