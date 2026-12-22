import { isId } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { isDate } from "../lib/isDate";

const PROFILES = "growth_organic_profiles";
const POSTS = "growth_organic_posts_metrics";
const FOLLOWERS = "growth_organic_daily_followers";

// account_id is the id of the Instagram profile, not of the connected account
const POST_COLUMNS = `id, account_id, post_id, caption, media_type, created_at, reach, impressions, likes, comments,
  saves, shares, reposts, post_thumbnail`;

const POST_NOT_FOUND = { error: "Post not found." };

// Older posts have no number of reposts
const toPost = (row) => ({ ...row, reposts: row.reposts ?? 0 });

// Say what is wrong with the profile or the period, or nothing when they are fine
function findProblem({ profile_id, from, to }) {
  if (!isId(profile_id)) return "Pick an Instagram account.";
  if ((from !== undefined && !isDate(from)) || (to !== undefined && !isDate(to))) return "Pick a valid period.";
}

// Get one Instagram profile. Null when it is missing or the user may not see it
async function getProfile(supabase, id) {
  const { data } = await supabase
    .from(PROFILES)
    .select("username, organic_account_id")
    .eq("id", id)
    .maybeSingle()
    .throwOnError();
  return data;
}

// Get the Instagram profiles behind the connected accounts, by name
export async function getInstagramProfiles(_req, res) {
  const query = res.locals.supabase.from(PROFILES).select("id, username, followers_count, organic_account_id");
  res.json(await getAllRows(query.order("username").order("id")));
}

// Get the posts of a profile, newest first. ?from= and ?to= are days in UTC, and both are included
export async function getInstagramPosts(req, res) {
  const problem = findProblem(req.query);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { profile_id, from, to } = req.query;
  if (!(await getProfile(supabase, profile_id))) return res.status(404).json({ error: "Instagram account not found." });

  const query = supabase.from(POSTS).select(POST_COLUMNS).eq("account_id", profile_id);
  if (from) query.gte("created_at", `${from}T00:00:00.000Z`);
  if (to) query.lte("created_at", `${to}T23:59:59.999Z`);
  const posts = await getAllRows(query.order("created_at", { ascending: false }).order("id", { ascending: false }));
  res.json(posts.map(toPost));
}

// Get everything on the page of one post: the post, its profile, and the posts before and after it, newest first
export async function getInstagramPost(req, res) {
  // The database counts these ids, so they are numbers
  const { postId } = req.params;
  if (!/^\d{1,18}$/.test(postId)) return res.status(404).json(POST_NOT_FOUND);

  const { supabase } = res.locals;
  const { data: post } = await supabase
    .from(POSTS)
    .select(POST_COLUMNS)
    .eq("id", postId)
    .maybeSingle()
    .throwOnError();
  if (!post) return res.status(404).json(POST_NOT_FOUND);

  const allPosts = supabase.from(POSTS).select("id").eq("account_id", post.account_id);
  const [profile, rows] = await Promise.all([
    getProfile(supabase, post.account_id),
    getAllRows(allPosts.order("created_at", { ascending: false }).order("id", { ascending: false })),
  ]);
  const index = rows.findIndex((row) => row.id === post.id);
  res.json({
    post: toPost(post),
    profile,
    previous_id: rows[index - 1]?.id ?? null,
    next_id: index === -1 ? null : (rows[index + 1]?.id ?? null),
  });
}

// Get the followers a profile gained on each day, oldest first. ?from= and ?to= are days, and both are included
export async function getInstagramFollowers(req, res) {
  const problem = findProblem(req.query);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { profile_id, from, to } = req.query;
  if (!(await getProfile(supabase, profile_id))) return res.status(404).json({ error: "Instagram account not found." });

  const query = supabase.from(FOLLOWERS).select("date, followers_gained").eq("account_id", profile_id);
  if (from) query.gte("date", from);
  if (to) query.lte("date", to);
  res.json(await getAllRows(query.order("date").order("id")));
}
