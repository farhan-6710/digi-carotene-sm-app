import { getAllRows } from "../getAllRows";

const POSTS = "dc_growth_organic_posts";

// account_id is the id of the Instagram profile, not of the connected account
const POST_COLUMNS = `id, account_id, post_id, caption, media_type, created_at, reach, impressions, likes, comments,
  saves, shares, reposts, post_thumbnail`;

// Older posts have no number of reposts
const toPost = (row) => ({ ...row, reposts: row.reposts ?? 0 });

// The posts of a profile, newest first. `from` and `to` are days in UTC, and both are included
export async function getPosts(supabase, profileId, { from, to }) {
  const query = supabase.from(POSTS).select(POST_COLUMNS).eq("account_id", profileId);
  if (from) query.gte("created_at", `${from}T00:00:00.000Z`);
  if (to) query.lte("created_at", `${to}T23:59:59.999Z`);
  const posts = await getAllRows(query.order("created_at", { ascending: false }).order("id", { ascending: false }));
  return posts.map(toPost);
}

// One post. Null when it is missing or the user may not see it. The database counts these ids, so they are numbers
export async function getPost(supabase, id) {
  if (!/^\d{1,18}$/.test(id)) return null;
  const { data } = await supabase.from(POSTS).select(POST_COLUMNS).eq("id", id).maybeSingle().throwOnError();
  return data && toPost(data);
}

// The ids of all posts of a profile, newest first
export async function getPostIds(supabase, profileId) {
  const query = supabase.from(POSTS).select("id").eq("account_id", profileId);
  const rows = await getAllRows(query.order("created_at", { ascending: false }).order("id", { ascending: false }));
  return rows.map(({ id }) => id);
}

// The profile that posts belong to. Null when it is missing or the user may not see it
export async function getProfile(supabase, id) {
  const { data } = await supabase
    .from("dc_growth_organic_profiles")
    .select("username, organic_account_id")
    .eq("id", id)
    .maybeSingle()
    .throwOnError();
  return data;
}

// The followers a profile gained on each day, oldest first. `from` and `to` are both included
export async function getFollowers(supabase, profileId, { from, to }) {
  const query = supabase.from("dc_growth_organic_daily_followers").select("date, followers_gained");
  query.eq("account_id", profileId);
  if (from) query.gte("date", from);
  if (to) query.lte("date", to);
  return getAllRows(query.order("date").order("id"));
}
