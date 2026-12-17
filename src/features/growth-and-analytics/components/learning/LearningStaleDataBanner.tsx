import { GrowthStaleDataBanner } from "@/features/growth-and-analytics/components/shared/GrowthStaleDataBanner";
import type { LearningStaleDataBannerProps } from "@/features/growth-and-analytics/types/learningComponents";

/** Learning surfaces reuse the shared Growth stale + refetch banner. */
export function LearningStaleDataBanner({
  lastSyncedAt,
  isStale,
  onRefetch,
  refetchDisabled,
}: LearningStaleDataBannerProps) {
  return (
    <GrowthStaleDataBanner
      lastSyncedAt={lastSyncedAt}
      isStale={isStale}
      onRefetch={onRefetch}
      refetchDisabled={refetchDisabled}
    />
  );
}
