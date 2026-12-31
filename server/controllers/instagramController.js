import { isId } from "../lib/checkId";
import { isDate } from "../lib/dates";
import { getAllRows } from "../lib/getAllRows";
import { getFollowers, getPost, getPostIds, getPosts, getProfile } from "../lib/results/instagramPosts";

// Why this profile or period can't be shown, or null when it can
function findProblem({ profile_id, from, to }) {
  if (!isId(profile_id)) return "Pick an Instagram account.";
  if ((from !== undefined && !isDate(from)) || (to !== undefined && !isDate(to))) return "Pick a valid period.";
  return null;
}

// Get the Instagram profiles behind the connected accounts, by name
export async function getInstagramProfiles(_req, res) {
  const query = res.locals.supabase
    .from("dc_growth_organic_profiles")
    .select("id, username, followers_count, organic_account_id");
  res.json(await getAllRows(query.order("username").order("id")));
}

// Get the posts of a profile, newest first. ?from= and ?to= are days in UTC, and both are included
export async function getInstagramPosts(req, res) {
  const problem = findProblem(req.query);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { profile_id, from, to } = req.query;
  if (!(await getProfile(supabase, profile_id))) return res.status(404).json({ error: "Instagram account not found." });
  res.json(await getPosts(supabase, profile_id, { from, to }));
}

// Get everything on the page of one post: the post, its profile, and the posts before and after it, newest first
export async function getInstagramPost(req, res) {
  const { supabase } = res.locals;
  const post = await getPost(supabase, req.params.postId);
  if (!post) return res.status(404).json({ error: "Post not found." });

  const [profile, ids] = await Promise.all([
    getProfile(supabase, post.account_id),
    getPostIds(supabase, post.account_id),
  ]);
  const index = ids.indexOf(post.id);
  res.json({
    post,
    profile,
    previous_id: ids[index - 1] ?? null,
    next_id: index === -1 ? null : (ids[index + 1] ?? null),
  });
}

// Get the followers a profile gained on each day, oldest first. ?from= and ?to= are days, and both are included
export async function getInstagramFollowers(req, res) {
  const problem = findProblem(req.query);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const { profile_id, from, to } = req.query;
  if (!(await getProfile(supabase, profile_id))) return res.status(404).json({ error: "Instagram account not found." });
  res.json(await getFollowers(supabase, profile_id, { from, to }));
}
