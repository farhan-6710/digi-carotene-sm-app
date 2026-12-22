import { MAX_POSTS } from "@/constants/assistant/assistantTools";
import { sumPosts } from "@/services/assistant/assistantOrganicToolsService";
import {
  text,
  withOrganicParam,
} from "@/utils/assistant/assistantToolArgs";
import { fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import {
  fetchInstagramFollowers,
  fetchInstagramPosts,
  fetchInstagramProfiles,
} from "@/services/growth/instagramService";
import { countFollowers, sumFollowersGained } from "@/utils/growth/content/instagramPostMetrics";

export const getOrganicAccountOverview = async (_userId, args, ctx) => {
  const organicAccountId = text(args, "organic_account_id");
  if (!organicAccountId) return { error: "organic_account_id is required." };

  const from = text(args, "from");
  const to = text(args, "to");
  const account = (await fetchOrganicAccounts()).find((one) => one.id === organicAccountId);
  if (!account) return { error: "Organic account not found." };

  const profile = (await fetchInstagramProfiles()).find((one) => one.organic_account_id === organicAccountId);
  if (!profile) {
    return {
      organicAccountId,
      platform: account.platform,
      name: account.account_name,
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
    fetchInstagramPosts(profile.id, range),
    fetchInstagramFollowers(profile.id, range),
  ]);
  const totals = sumPosts(posts);

  return {
    organicAccountId,
    platform: account.platform,
    name: account.account_name,
    username: profile.username,
    followers: countFollowers(account, profile),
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
      postId: String(post.id),
      metaPostId: post.post_id,
      caption: post.caption.slice(0, 120),
      reach: post.reach,
      views: post.impressions,
      likes: post.likes,
      comments: post.comments,
      shares: post.shares,
      saves: post.saves,
      createdAt: post.created_at,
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
