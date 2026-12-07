import { useGrowthPaths } from "@/features/growth-and-analytics/hooks/shared/useGrowthPaths";
import type { GrowthAdDetailBackButtonProps } from "@/features/growth-and-analytics/types/detailComponents";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function GrowthAdDetailBackButton({
  campaignId,
  adsetId,
  adAccountId,
  platform = "meta_ads",
}: GrowthAdDetailBackButtonProps) {
  const { buildAdsetDetailPath } = useGrowthPaths();

  return (
    <BackLinkButton to={buildAdsetDetailPath(campaignId, adsetId, adAccountId)} label={platform === "google_ads" ? "Back to ad group" : "Back to ad set"} />
  );
}
