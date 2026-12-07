import { getMetaFollowerCountSyncRange } from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import { assertBackfillNotAborted } from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { replaceDailyFollowersForProfile } from "@/services/growth/instagramDailyFollowersService";
import { fetchInstagramBackfillFollowerGainByDay } from "@/services/growth/metaInstagramBackfillInsightsService";

/** Follower gains per day (Meta 30-day cap) replace the stored history for the profile. */
export async function backfillInstagramFollowerHistory(
  profileId: string,
  instagramId: string,
  accessToken: string,
  signal?: AbortSignal,
): Promise<void> {
  const followerRange = getMetaFollowerCountSyncRange();
  const dailyFollowers = await fetchInstagramBackfillFollowerGainByDay(
    instagramId,
    accessToken,
    followerRange,
  );
  assertBackfillNotAborted(signal);

  await replaceDailyFollowersForProfile(
    profileId,
    dailyFollowers,
    followerRange.from,
    followerRange.to,
  );
}
