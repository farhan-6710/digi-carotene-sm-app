/**
 * Organic Pulse tools — Instagram post metrics from DB; Facebook returns
 * page followers (posts are live-only and not cached for tools yet).
 */
import { MAX_POSTS } from "@/features/growth-and-analytics/assistant/constants/assistantTools";
import type { AssistantTool } from "@/features/growth-and-analytics/assistant/types/tools";
import { getOrganicAccountOverview } from "@/features/growth-and-analytics/assistant/utils/assistantOrganicOverviewTool";
import {
  text,
  withOrganicParam,
} from "@/features/growth-and-analytics/assistant/utils/assistantToolArgs";
import {
  fetchOrganicAccountById,
  fetchOrganicAccounts,
} from "@/services/growth/growthAccountsService";
import { fetchInstagramProfileById } from "@/services/growth/instagramProfilesService";
import {
  fetchPastPostById,
  fetchPastPostsForProfile,
} from "@/services/growth/pastPostsMetricsService";

export function sumPosts(
  posts: Awaited<ReturnType<typeof fetchPastPostsForProfile>>,
) {
  return posts.reduce(
    (totals, post) => ({
      reach: totals.reach + post.reach,
      impressions: totals.impressions + post.impressions,
      likes: totals.likes + post.likes,
      comments: totals.comments + post.comments,
      saves: totals.saves + post.saves,
      shares: totals.shares + post.shares,
      reposts: totals.reposts + post.reposts,
    }),
    {
      reach: 0,
      impressions: 0,
      likes: 0,
      comments: 0,
      saves: 0,
      shares: 0,
      reposts: 0,
    },
  );
}

export const listOrganicAccounts: AssistantTool = async (_userId, args, ctx) => {
  const query = text(args, "query")?.toLowerCase();
  const accounts = await fetchOrganicAccounts();
  const filtered = accounts.filter((account) => {
    if (!query) return true;
    return `${account.accountName} ${account.platform}`
      .toLowerCase()
      .includes(query);
  });

  return {
    accounts: filtered.slice(0, MAX_POSTS).map((account) => ({
      organicAccountId: account.id,
      platform: account.platform,
      name: account.accountName,
      followers: account.followers,
      lastSyncedAt: account.lastSyncedAt,
      link: withOrganicParam(ctx.basePath, account.id),
      contentLink: withOrganicParam(
        `${ctx.basePath}/content-performance`,
        account.id,
      ),
    })),
  };
};

export const getOrganicPostPerformance: AssistantTool = async (_userId, args, ctx) => {
  const postId = text(args, "post_id");
  if (!postId) return { error: "post_id is required." };

  const post = await fetchPastPostById(postId);
  if (!post) return { error: "Post not found in synced metrics." };

  const profile = await fetchInstagramProfileById(post.accountId);
  const organicAccountId = profile?.organicAccountId ?? "";
  const account = organicAccountId
    ? await fetchOrganicAccountById(organicAccountId)
    : null;

  return {
    postId: post.id,
    metaPostId: post.postId,
    organicAccountId: organicAccountId || null,
    accountName: account?.accountName ?? profile?.username ?? null,
    caption: post.caption.slice(0, 240),
    mediaType: post.mediaType,
    createdAt: post.createdAt,
    reach: post.reach,
    views: post.impressions,
    likes: post.likes,
    comments: post.comments,
    saves: post.saves,
    shares: post.shares,
    reposts: post.reposts,
    link: organicAccountId
      ? withOrganicParam(
          `${ctx.basePath}/content-performance/posts/${post.id}`,
          organicAccountId,
        )
      : `${ctx.basePath}/content-performance/posts/${post.id}`,
  };
};

export const ORGANIC_TOOLS: Record<string, AssistantTool> = {
  list_organic_accounts: listOrganicAccounts,
  get_organic_account_overview: getOrganicAccountOverview,
  get_organic_post_performance: getOrganicPostPerformance,
};
