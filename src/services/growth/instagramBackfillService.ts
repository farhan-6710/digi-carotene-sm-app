import { isWithinOrganicAccBackfillWindow } from "@/features/growth-and-analytics/utils/content/organicAccBackfillWindow";
import {
  assertBackfillNotAborted,
  type BackfillProgressOptions,
  reportBackfillProgress,
} from "@/features/growth-and-analytics/utils/shared/backfillProgress";
import { mapMediaToInsert, mapMetaMediaTypeToDb } from "@/services/growth/instagramBackfillMappers";
import { backfillInstagramFollowerHistory } from "@/services/growth/instagramFollowerBackfillService";
import {
  fetchInstagramProfileByOrganicAccountId,
  updateInstagramProfileToken,
} from "@/services/growth/instagramProfilesService";
import { fetchInstagramBackfillPostInsights } from "@/services/growth/metaInstagramBackfillInsightsService";
import {
  fetchInstagramBackfillMedia,
  fetchInstagramBackfillProfile,
} from "@/services/growth/metaInstagramBackfillService";
import { touchOrganicAccountLastSynced } from "@/services/growth/organicAccountSyncService";
import { type PastPostInsert } from "@/services/growth/pastPostMappers";
import { replacePastPostsForProfile } from "@/services/growth/pastPostsMetricsMutationsService";

/** Backfill/refetch Instagram posts (90d) + follower gains (Meta 30d cap). */
export async function runInstagramBackfill(
  profileId: string,
  instagramId: string,
  accessToken: string,
  organicAccountId: string,
  options?: BackfillProgressOptions,
): Promise<number> {
  assertBackfillNotAborted(options?.signal);

  reportBackfillProgress(options, {
    completed: 0,
    total: 1,
    label: "Reading your Instagram profile…",
  });

  const profile = await fetchInstagramBackfillProfile(instagramId, accessToken);
  assertBackfillNotAborted(options?.signal);

  const media = await fetchInstagramBackfillMedia(instagramId, accessToken);
  assertBackfillNotAborted(options?.signal);

  const recentMedia = media.filter((item) =>
    isWithinOrganicAccBackfillWindow(item.timestamp),
  );

  const total = recentMedia.length + 1;
  reportBackfillProgress(options, {
    completed: 0,
    total,
    label: "Updating recent posts…",
  });

  const posts: PastPostInsert[] = [];
  for (let index = 0; index < recentMedia.length; index += 1) {
    assertBackfillNotAborted(options?.signal);
    const item = recentMedia[index];
    const mediaType = mapMetaMediaTypeToDb(item.media_type, item.media_product_type);
    const insights = await fetchInstagramBackfillPostInsights(item.id, accessToken);
    posts.push(mapMediaToInsert(item, mediaType, insights));
    reportBackfillProgress(options, {
      completed: index + 1,
      total,
      label: "Updating recent posts…",
    });
  }

  assertBackfillNotAborted(options?.signal);
  await replacePastPostsForProfile(profileId, posts);

  reportBackfillProgress(options, {
    completed: Math.max(total - 1, 0),
    total,
    label: "Updating follower history…",
  });

  await backfillInstagramFollowerHistory(profileId, instagramId, accessToken, options?.signal);

  await updateInstagramProfileToken(
    profileId,
    accessToken,
    profile.followersCount,
    profile.username,
  );

  await touchOrganicAccountLastSynced(organicAccountId);

  reportBackfillProgress(options, {
    completed: total,
    total,
    label: "All set — finishing up…",
  });

  return posts.length;
}

export async function rerunInstagramBackfillForOrganicAccount(
  organicAccountId: string,
  accessToken: string,
  options?: BackfillProgressOptions,
): Promise<number> {
  const profile = await fetchInstagramProfileByOrganicAccountId(organicAccountId);
  if (!profile) return 0;

  return runInstagramBackfill(
    profile.id,
    profile.instagramId,
    accessToken,
    organicAccountId,
    options,
  );
}
