/**
 * Organic Pulse tools — Instagram post metrics from DB; Facebook returns
 * page followers (posts are live-only and not cached for tools yet).
 */
import { MAX_POSTS } from "@/constants/assistant/assistantTools";
import { getOrganicAccountOverview } from "@/services/assistant/assistantOrganicOverviewToolService";
import {
  text,
  withOrganicParam,
} from "@/utils/assistant/assistantToolArgs";
import { fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import { fetchInstagramPost } from "@/services/growth/instagramService";

export function sumPosts(posts) {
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

const listOrganicAccounts = async (_userId, args, ctx) => {
  const query = text(args, "query")?.toLowerCase();
  const accounts = await fetchOrganicAccounts();
  const filtered = accounts.filter((account) => {
    if (!query) return true;
    return `${account.account_name} ${account.platform}`
      .toLowerCase()
      .includes(query);
  });

  return {
    accounts: filtered.slice(0, MAX_POSTS).map((account) => ({
      organicAccountId: account.id,
      platform: account.platform,
      name: account.account_name,
      followers: account.followers,
      lastSyncedAt: account.last_synced_at,
      link: withOrganicParam(ctx.basePath, account.id),
      contentLink: withOrganicParam(
        `${ctx.basePath}/content-performance`,
        account.id,
      ),
    })),
  };
};

const getOrganicPostPerformance = async (_userId, args, ctx) => {
  const postId = text(args, "post_id");
  if (!postId) return { error: "post_id is required." };

  const page = await fetchInstagramPost(postId);
  if (!page) return { error: "Post not found in synced metrics." };

  const { post, profile } = page;
  const organicAccountId = profile?.organic_account_id ?? "";
  const account = organicAccountId
    ? (await fetchOrganicAccounts()).find((one) => one.id === organicAccountId)
    : null;

  return {
    postId: String(post.id),
    metaPostId: post.post_id,
    organicAccountId: organicAccountId || null,
    accountName: account?.account_name ?? profile?.username ?? null,
    caption: post.caption.slice(0, 240),
    mediaType: post.media_type,
    createdAt: post.created_at,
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

export const ORGANIC_TOOLS = {
  list_organic_accounts: listOrganicAccounts,
  get_organic_account_overview: getOrganicAccountOverview,
  get_organic_post_performance: getOrganicPostPerformance,
};
