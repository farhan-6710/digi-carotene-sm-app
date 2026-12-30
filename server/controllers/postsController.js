import { isId } from "../lib/checkId";
import { isDate } from "../lib/dates";
import { getAllRows } from "../lib/getAllRows";
import { findContentOfPost } from "../lib/plans/planContentColumns";
import { isPostStatus, POST_COLUMNS, POST_NOT_FOUND, toPost } from "../lib/postColumns";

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

// The ids of the projects of a client
async function getProjectIds(supabase, clientId) {
  const { data } = await supabase.from("dc_sm_projects").select("id").eq("client_id", clientId).throwOnError();
  return data.map((project) => project.id);
}

// Get the user's own posts, earliest first. Row level security picks them: every post, or those of their projects and
// those they created. ?project_id= and ?client_id= get those of one project or client.
// ?from= and ?to= (days to be posted) and ?status= narrow the list
export async function getPosts(req, res) {
  if (!areValidFilters(req.query)) return res.status(400).json({ error: "The request is not valid." });
  const { from, to, status, project_id, client_id } = req.query;
  const { supabase } = res.locals;

  const query = supabase
    .from("dc_posts")
    .select(POST_COLUMNS)
    .order("to_be_posted_date")
    .order("to_be_posted_time")
    .order("id");
  if (project_id) query.eq("project_id", project_id);
  else if (client_id) query.in("project_id", await getProjectIds(supabase, client_id));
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
    .from("dc_posts")
    .select(POST_COLUMNS)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(POST_NOT_FOUND);
  res.json({ ...toPost(data), plan_content: await findContentOfPost(supabase, data) });
}

// Delete a post. Content of a production plan that was moved to it can then be moved again
export async function deletePost(req, res) {
  const { data } = await res.locals.supabase.from("dc_posts").delete().eq("id", req.params.id).select("id").throwOnError();
  if (!data.length) return res.status(404).json(POST_NOT_FOUND);
  res.json({ success: true });
}
