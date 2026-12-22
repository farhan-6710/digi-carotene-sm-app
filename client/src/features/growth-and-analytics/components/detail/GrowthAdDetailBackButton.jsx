import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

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
