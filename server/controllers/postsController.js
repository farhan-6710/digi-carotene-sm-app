import { isId } from "../lib/checkId";
import { getAllRows } from "../lib/getAllRows";
import { isDate } from "../lib/isDate";
import { findContentOfPost } from "../lib/planContentColumns";
import { isPostStatus } from "../lib/postColumns";
import { getWantedProjectIds } from "../lib/postProjects";
import { POST_COLUMNS, POST_NOT_FOUND, toPost } from "../lib/postRow";

// True when the filters in the address can be used
function areValidFilters({ from, to, project_id, client_id, status }) {
  const isDateOrMissing = (value) => value === undefined || isDate(value);
  const isIdOrMissing = (value) => value === undefined || isId(value);
  return (
    [from, to].every(isDateOrMissing) &&
    [project_id, client_id].every(isIdOrMissing) &&
    (status === undefined || isPostStatus(status))
  );
}

// Get the user's own posts, earliest first: all for an admin, else those of the projects they manage or work on.
// ?project_id= and ?client_id= get those of one project or client, and ?all=true every post the user may open.
// ?from= and ?to= (days to be posted) and ?status= narrow the list
export async function getPosts(req, res) {
  if (!areValidFilters(req.query)) return res.status(400).json({ error: "The request is not valid." });
  const { from, to, status } = req.query;

  // No projects means no posts, not all posts
  const projectIds = await getWantedProjectIds(req.query, res.locals);
  if (projectIds?.length === 0) return res.json([]);

  const query = res.locals.supabase
    .from("posts")
    .select(POST_COLUMNS)
    .order("to_be_posted_date")
    .order("to_be_posted_time")
    .order("id");
  if (projectIds) query.in("project_id", projectIds);
  if (from) query.gte("to_be_posted_date", from);
  if (to) query.lte("to_be_posted_date", to);
  if (status) query.eq("status", status);

  const rows = await getAllRows(query);
  res.json(rows.map(toPost));
}

// Get one post, with the production plan content it was made from as plan_content
export async function getPost(req, res) {
  const { supabase } = res.locals;
  const { data } = await supabase
    .from("posts")
    .select(POST_COLUMNS)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(POST_NOT_FOUND);
  res.json({ ...toPost(data), plan_content: await findContentOfPost(supabase, data) });
}

// Delete a post. Content of a production plan that was moved to it can then be moved again
export async function deletePost(req, res) {
  const { data } = await res.locals.supabase.from("posts").delete().eq("id", req.params.id).select("id").throwOnError();
  if (!data.length) return res.status(404).json(POST_NOT_FOUND);
  res.json({ success: true });
}
