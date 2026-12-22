import { GrowthStaleDataBanner } from "@/features/growth-and-analytics/components/shared/GrowthStaleDataBanner";

/** Learning surfaces reuse the shared Growth stale + refetch banner. */
export function LearningStaleDataBanner({
  lastSyncedAt,
  isStale,
  onRefetch,
  refetchDisabled,
}) {
  return (
    <GrowthStaleDataBanner
      lastSyncedAt={lastSyncedAt}
      isStale={isStale}
      onRefetch={onRefetch}
      refetchDisabled={refetchDisabled}
    />
  );
}
