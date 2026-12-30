import { providerError } from "../lib/providerError";
import { getAllFromMeta, getFromMeta, INSTAGRAM_VERSION } from "./callMeta";
import { getFollowerDays, getMoments, getSyncDays, isInDays, startOfDay } from "./resultsDates";
import { toFollowerDays, toPost } from "./instagramRows";
import { replaceRows } from "./saveRows";

const POST_FIELDS =
  "id,caption,media_type,media_product_type,timestamp,like_count,comments_count,media_url,thumbnail_url";

// Meta's errors that are about the whole sync and not about one number: too many calls, a short outage, an old key
const STOP_CODES = [2, 4, 17, 32, 190, 613, 80002];

// One number of a post. Meta refuses some for some posts, which counts as 0. Asked one by one, because one
// refused number would refuse them all. Any other failure stops the sync, or it would save wrong zeros
async function getPostNumber(postId, metric, steps) {
  try {
    const params = { metric, period: "lifetime" };
    const answer = await getFromMeta(INSTAGRAM_VERSION, `${postId}/insights`, params, steps);
    const value = answer.data?.find((one) => one.name === metric)?.values?.[0]?.value;
    return typeof value === "number" ? value : 0;
  } catch (error) {
    if (!error.metaCode || STOP_CODES.includes(error.metaCode)) throw error;
    return 0;
  }
}

async function getPostNumbers(postId, steps) {
  const [reach, impressions, saves, shares, reposts] = await Promise.all(
    // Newer posts have no impressions, so the views are saved as impressions
    ["reach", "views", "saved", "shares", "reposts"].map((metric) => getPostNumber(postId, metric, steps)),
  );
  return { reach, impressions, saves, shares, reposts };
}

// The posts and followers belong to the Instagram profile. An account that was connected without one gets it here
async function saveProfile(supabase, account, { username, followers_count }) {
  const { data, error } = await supabase
    .from("dc_growth_organic_profiles")
    .upsert(
      {
        organic_account_id: account.id,
        instagram_id: account.account_id,
        username: username ?? "",
        followers_count: followers_count ?? 0,
      },
      { onConflict: "organic_account_id" },
    )
    .select("id")
    .single();
  if (error?.code === "23505") throw providerError("This account is already connected.");
  if (error) throw error;
  return data.id;
}

// Loads the last 90 days of posts and 30 days of followers of an Instagram account, then saves them.
// `signal` stops it until saving starts, and `onStep(completed, total, label)` tells how far it is
export async function syncInstagram(supabase, account, { key, signal, onStep }) {
  // The key can read every client's account, so the id comes from the account, which only the team can change.
  // A client may change their own profile row
  const instagramId = account.account_id;
  const days = getSyncDays();
  const followerDays = getFollowerDays();

  onStep(0, 1, "Reading your Instagram profile…");
  const profile = await getFromMeta(INSTAGRAM_VERSION, instagramId, { fields: "followers_count,username" }, { key, signal });
  const allPosts = await getAllFromMeta(
    INSTAGRAM_VERSION,
    `${instagramId}/media`,
    { fields: POST_FIELDS, limit: "100" },
    { key, signal },
  );
  const recentPosts = allPosts.filter((post) => isInDays(post.timestamp, days));

  const total = recentPosts.length + 1;
  onStep(0, total, "Updating recent posts…");
  const posts = [];
  for (const [index, post] of recentPosts.entries()) {
    posts.push(toPost(post, await getPostNumbers(post.id, { key, signal })));
    onStep(index + 1, total, "Updating recent posts…");
  }

  onStep(total - 1, total, "Updating follower history…");
  const followers = await getFromMeta(
    INSTAGRAM_VERSION,
    `${instagramId}/insights`,
    {
      period: "day",
      since: startOfDay(followerDays.from),
      until: startOfDay(followerDays.to),
      metric: "follower_count",
    },
    { key, signal },
  );

  // From here on it is finished, even when the user cancels
  signal.throwIfAborted();
  const owner = { account_id: await saveProfile(supabase, account, profile) };
  // Older posts were not loaded, so they stay
  await replaceRows(
    supabase,
    { table: "dc_growth_organic_posts", key: "account_id,post_id", owner, days: getMoments(days), dayColumn: "created_at" },
    posts,
  );
  await replaceRows(
    supabase,
    { table: "dc_growth_organic_daily_followers", key: "account_id,date", owner, days: followerDays, dayColumn: "date" },
    toFollowerDays(followers),
  );
  onStep(total, total, "All set — finishing up…");
}
