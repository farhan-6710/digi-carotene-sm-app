import { getTeamMember } from "../lib/getTeamMember";
import { dateInIndia, isPastInIndia, timeInIndia } from "../lib/indiaTime";
import { createPostApproval } from "../lib/postApprovalRequest";
import { findPostProblem, isPostStatus, toNewPostColumns, toPostColumns } from "../lib/postColumns";
import { findPostProject } from "../lib/postProjects";
import { POST_COLUMNS, POST_NOT_FOUND, toPost } from "../lib/postRow";

const NOT_ALLOWED = { error: "You don't have permission to do that." };
const WRONG_PROJECT = { error: "Please select a valid project or create one first." };

// Create a post. When an SM executive picks a time that is over, it becomes an approval request instead,
// and the answer is { needs_approval: true }. Content moved from a production plan needs no approval
export async function createPost(req, res) {
  const post = req.body;
  const problem = findPostProblem(post);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const member = await getTeamMember(res.locals);
  if (!member) return res.status(403).json(NOT_ALLOWED);
  const project = await findPostProject(post.projectId, member, supabase);
  if (!project) return res.status(400).json(WRONG_PROJECT);

  // The database checks this rule too, and that the content is really from a plan
  const isBackdated = isPastInIndia(post.toBePostedOn);
  if (member.team_role === "sm_executive" && isBackdated && !post.sourceProductionPlanItemId) {
    await createPostApproval(supabase, { post, project, requesterId: member.id });
    return res.status(201).json({ needs_approval: true });
  }

  const { data } = await supabase.from("posts").insert(toNewPostColumns(post)).select(POST_COLUMNS).single().throwOnError();
  res.status(201).json(toPost(data));
}

// Change a post. Its content from a production plan stays as it is
export async function updatePost(req, res) {
  const problem = findPostProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const member = await getTeamMember(res.locals);
  if (!member) return res.status(403).json(NOT_ALLOWED);
  if (!(await findPostProject(req.body.projectId, member, supabase))) return res.status(400).json(WRONG_PROJECT);

  await savePost(res, req.params.id, toPostColumns(req.body));
}

// Change only the status. A post that is posted gets the date and time in India now, any other status clears them
export async function updatePostStatus(req, res) {
  const { status } = req.body;
  if (!isPostStatus(status)) return res.status(400).json({ error: "Pick a status from the list." });

  const isPosted = status === "posted";
  await savePost(res, req.params.id, {
    status,
    posted_date: isPosted ? dateInIndia() : null,
    posted_time: isPosted ? timeInIndia() : null,
  });
}

// Update the row and answer with the changed post
async function savePost(res, id, columns) {
  const { data } = await res.locals.supabase
    .from("posts")
    .update(columns)
    .eq("id", id)
    .select(POST_COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(POST_NOT_FOUND);
  res.json(toPost(data));
}
