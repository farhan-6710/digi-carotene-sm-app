import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

// Back from an ad to its ad set (Google: ad group)
export function GrowthAdDetailBackButton({
  campaignId,
  adsetId,
  adAccountId,
  platform = "meta_ads",
}) {
  const { buildAdsetDetailPath } = useGrowthPaths();

  return (
    <BackLinkButton to={buildAdsetDetailPath(campaignId, adsetId, adAccountId)} label={platform === "google_ads" ? "Back to ad group" : "Back to ad set"} />
  );
}
