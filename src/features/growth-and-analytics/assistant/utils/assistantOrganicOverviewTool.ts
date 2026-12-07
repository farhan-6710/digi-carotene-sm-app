import { MAX_POSTS } from "@/features/growth-and-analytics/assistant/constants/assistantTools";
import type { AssistantTool } from "@/features/growth-and-analytics/assistant/types/tools";
import { sumPosts } from "@/features/growth-and-analytics/assistant/utils/assistantOrganicTools";
import {
  text,
  withOrganicParam,
} from "@/features/growth-and-analytics/assistant/utils/assistantToolArgs";
import { fetchOrganicAccountById } from "@/services/growth/growthAccountsService";
import {
  fetchDailyFollowersForProfile,
  sumFollowersGained,
} from "@/services/growth/instagramDailyFollowersService";
import { fetchInstagramProfileByOrganicAccountId } from "@/services/growth/instagramProfilesService";
import { fetchPastPostsForProfile } from "@/services/growth/pastPostsMetricsService";

export const getOrganicAccountOverview: AssistantTool = async (_userId, args, ctx) => {
  const organicAccountId = text(args, "organic_account_id");
  if (!organicAccountId) return { error: "organic_account_id is required." };

  const from = text(args, "from");
  const to = text(args, "to");
  const account = await fetchOrganicAccountById(organicAccountId);
  if (!account) return { error: "Organic account not found." };

  const profile = await fetchInstagramProfileByOrganicAccountId(organicAccountId);
  if (!profile) {
    return {
      organicAccountId,
      platform: account.platform,
      name: account.accountName,
      followers: account.followers,
      note:
        account.platform === "facebook"
          ? "Facebook page followers are available; post reach/views/shares are not cached for tools yet. Use the Content Performance UI for live Facebook posts."
          : "No Instagram profile linked yet. Sync the account from Manage Accounts.",
      contentLink: withOrganicParam(
        `${ctx.basePath}/content-performance`,
        organicAccountId,
      ),
    };
  }

  const range = { from, to };
  const [posts, followerRows] = await Promise.all([
    fetchPastPostsForProfile(profile.id, range),
    fetchDailyFollowersForProfile(profile.id, range),
  ]);
  const totals = sumPosts(posts);

  return {
    organicAccountId,
    platform: account.platform,
    name: account.accountName,
    username: profile.username,
    followers: profile.followersCount || account.followers,
    followersGained: sumFollowersGained(followerRows),
    from: from ?? null,
    to: to ?? null,
    postCount: posts.length,
    totals: {
      reach: totals.reach,
      views: totals.impressions,
      likes: totals.likes,
      comments: totals.comments,
      saves: totals.saves,
      shares: totals.shares,
      reposts: totals.reposts,
    },
    recentPosts: posts.slice(0, MAX_POSTS).map((post) => ({
      postId: post.id,
      metaPostId: post.postId,
      caption: post.caption.slice(0, 120),
      reach: post.reach,
      views: post.impressions,
      likes: post.likes,
      comments: post.comments,
      shares: post.shares,
      saves: post.saves,
      createdAt: post.createdAt,
      link: withOrganicParam(
        `${ctx.basePath}/content-performance/posts/${post.id}`,
        organicAccountId,
      ),
    })),
    contentLink: withOrganicParam(
      `${ctx.basePath}/content-performance`,
      organicAccountId,
    ),
  };
};
