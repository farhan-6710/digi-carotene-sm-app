import { useParams } from "react-router";

import { useResultsPaths } from "@/hooks/results/shared/useResultsPaths";
import { useSelectedAdAccount } from "@/hooks/results/shared/useSelectedAdAccount";

// The open campaign, ad set or ad, read from the address: its level, its id, what it is called, and the addresses around it.
// Google calls an ad set an ad group
export function useAdItemPaths() {
  const { campaignId, adsetId, adId } = useParams();
  const { accountId, activeAccount } = useSelectedAdAccount();
  const paths = useResultsPaths();
  const adsetLabel = activeAccount?.platform === "google_ads" ? "ad group" : "ad set";

  const campaignPath = paths.buildCampaignDetailPath(campaignId, accountId);
  const adsetPath = paths.buildAdsetDetailPath(campaignId, adsetId, accountId);

  if (!adsetId) {
    return {
      level: "campaign",
      itemId: campaignId,
      label: "campaign",
      back: { to: paths.buildAdsPath(accountId), label: "Back to ads" },
      overviewPath: campaignPath,
      learningPath: paths.buildCampaignLearningPath(campaignId, accountId),
      buildSiblingPath: (id) => paths.buildCampaignDetailPath(id, accountId),
    };
  }

  if (!adId) {
    return {
      level: "adset",
      itemId: adsetId,
      label: adsetLabel,
      back: { to: campaignPath, label: "Back to campaign" },
      overviewPath: adsetPath,
      learningPath: paths.buildAdsetLearningPath(campaignId, adsetId, accountId),
      buildSiblingPath: (id) => paths.buildAdsetDetailPath(campaignId, id, accountId),
    };
  }

  return {
    level: "ad",
    itemId: adId,
    label: "ad",
    back: { to: adsetPath, label: `Back to ${adsetLabel}` },
    overviewPath: paths.buildAdDetailPath(campaignId, adsetId, adId, accountId),
    learningPath: paths.buildAdLearningPath(campaignId, adsetId, adId, accountId),
    buildSiblingPath: (id) => paths.buildAdDetailPath(campaignId, adsetId, id, accountId),
  };
}
