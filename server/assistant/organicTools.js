import { ORGANIC_ACCOUNT_COLUMNS } from "../growth/accountColumns";
import { isId } from "../lib/checkId";
import { getFollowers, getPost, getPosts, getProfile } from "../lib/instagramPosts";
import { findPeriodProblem, MAX_POSTS, text, withOrganicAccount } from "./toolValues";
import { getPostTotals, sum } from "./totals";

// One connected account. Null when it is missing or the user may not see it
async function getAccount(supabase, id) {
  if (!isId(id)) return null;
  const query = supabase.from("growth_organic_accounts").select(ORGANIC_ACCOUNT_COLUMNS).eq("id", id);
  const { data } = await query.maybeSingle().throwOnError();
  return data;
}

// The connected Instagram and Facebook accounts
export async function listOrganicAccounts({ supabase, basePath }, args) {
  const query = text(args, "query")?.toLowerCase() ?? "";
  const accounts = supabase.from("growth_organic_accounts").select(ORGANIC_ACCOUNT_COLUMNS);
  const { data } = await accounts.order("created_at").order("id").throwOnError();
  const found = data.filter(({ account_name, platform }) => `${account_name} ${platform}`.toLowerCase().includes(query));
  return {
    accounts: found.slice(0, MAX_POSTS).map((account) => ({
      organicAccountId: account.id,
      platform: account.platform,
      name: account.account_name,
      followers: account.followers,
      lastSyncedAt: account.last_synced_at,
      link: withOrganicAccount(basePath, account.id),
      contentLink: withOrganicAccount(`${basePath}/content-performance`, account.id),
    })),
  };
}

// The followers of an account, and its Instagram posts in a period. The posts of a Facebook Page are not stored
export async function getOrganicAccountOverview({ supabase, basePath }, args) {
  const organicAccountId = text(args, "organic_account_id");
  if (!organicAccountId) return { error: "organic_account_id is required." };
  const from = text(args, "from");
  const to = text(args, "to");
  const problem = findPeriodProblem({ from, to });
  if (problem) return { error: problem };

  const account = await getAccount(supabase, organicAccountId);
  if (!account) return { error: "Organic account not found." };

  const { platform, account_name: name } = account;
  const contentLink = withOrganicAccount(`${basePath}/content-performance`, organicAccountId);
  const profiles = supabase.from("growth_organic_profiles").select("id, username, followers_count");
  const { data } = await profiles.eq("organic_account_id", organicAccountId).order("username").order("id").throwOnError();
  const [profile] = data;
  if (!profile) {
    const note =
      platform === "facebook"
        ? "Facebook page followers are available; post reach/views/shares are not cached for tools yet. Use the Content Performance UI for live Facebook posts."
        : "No Instagram profile linked yet. Sync the account from Manage Accounts.";
    return { organicAccountId, platform, name, followers: account.followers, note, contentLink };
  }

  const [posts, followers] = await Promise.all([
    getPosts(supabase, profile.id, { from, to }),
    getFollowers(supabase, profile.id, { from, to }),
  ]);
  return {
    organicAccountId,
    platform,
    name,
    username: profile.username,
    // Refetch updates the followers of the profile, so that number is newer than the one of the account
    followers: profile.followers_count || account.followers,
    followersGained: sum(followers, "followers_gained"),
    from: from ?? null,
    to: to ?? null,
    postCount: posts.length,
    totals: { ...getPostTotals(posts), reposts: sum(posts, "reposts") },
    recentPosts: posts.slice(0, MAX_POSTS).map((post) => ({
      postId: String(post.id),
      metaPostId: post.post_id,
      caption: (post.caption ?? "").slice(0, 120),
      ...getPostTotals([post]),
      createdAt: post.created_at,
      link: withOrganicAccount(`${basePath}/content-performance/posts/${post.id}`, organicAccountId),
    })),
    contentLink,
  };
}

// One stored Instagram post
export async function getOrganicPostPerformance({ supabase, basePath }, args) {
  const postId = text(args, "post_id");
  if (!postId) return { error: "post_id is required." };
  const post = await getPost(supabase, postId);
  if (!post) return { error: "Post not found in synced metrics." };

  const profile = await getProfile(supabase, post.account_id);
  const account = await getAccount(supabase, profile?.organic_account_id);
  const link = `${basePath}/content-performance/posts/${post.id}`;
  return {
    postId: String(post.id),
    metaPostId: post.post_id,
    organicAccountId: profile?.organic_account_id || null,
    accountName: account?.account_name ?? profile?.username ?? null,
    caption: (post.caption ?? "").slice(0, 240),
    mediaType: post.media_type,
    createdAt: post.created_at,
    ...getPostTotals([post]),
    reposts: post.reposts,
    link: profile?.organic_account_id ? withOrganicAccount(link, profile.organic_account_id) : link,
  };
}
