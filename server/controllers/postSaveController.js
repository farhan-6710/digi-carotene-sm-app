import { emailPostApprovers } from "../lib/emails/approvalEmails";
import { isIdList } from "../lib/checkId";
import { sendInBackground } from "../lib/emails/emailTeam";
import { dateInIndia, isPastInIndia, timeInIndia } from "../lib/indiaTime";
import { findPostProject } from "../lib/projects/ownProjects";
import { createPostApproval } from "../lib/postApprovalRequest";
import {
  findPostProblem,
  isPostStatus,
  POST_COLUMNS,
  POST_NOT_FOUND,
  toNewPostColumns,
  toPost,
  toPostColumns,
} from "../lib/postColumns";
import { can } from "../lib/permissions";
import { getTeamMember } from "../lib/signedInUser";

const NOT_ALLOWED = { error: "You don't have permission to do that." };
const PICK_A_STATUS = { error: "Pick a status from the list." };
const NONE_CHANGED = { error: "These posts already have this status, or they are gone." };
const WRONG_PROJECT = { error: "Please select a valid project or create one first." };

// Create a post. When someone who can't approve posts picks a time that is over, it becomes an approval request
// instead, and the answer is { needs_approval: true }. Content moved from a production plan needs no approval
export async function createPost(req, res) {
  const post = req.body;
  const problem = findPostProblem(post);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const member = await getTeamMember(res.locals);
  if (!can(member, "posts.create")) return res.status(403).json(NOT_ALLOWED);
  if (!(await findPostProject(post.projectId, member, supabase))) return res.status(400).json(WRONG_PROJECT);

  // The database checks this rule too, and that the content is really from a plan
  const isBackdated = isPastInIndia(post.toBePostedOn);
  if (!can(member, "posts.approve") && isBackdated && !post.sourceProductionPlanItemId) {
    await createPostApproval(supabase, { post, requesterId: member.id });
    sendInBackground(() => emailPostApprovers(res.locals, post));
    return res.status(201).json({ needs_approval: true });
  }

  const { data } = await supabase
    .from("dc_posts")
    .insert(toNewPostColumns(post))
    .select(POST_COLUMNS)
    .single()
    .throwOnError();
  res.status(201).json(toPost(data));
}

// Change a post. Its content from a production plan stays as it is. The database checks the project it moves to
export async function updatePost(req, res) {
  const problem = findPostProblem(req.body);
  if (problem) return res.status(400).json({ error: problem });

  await savePost(res, req.params.id, toPostColumns(req.body));
}

// The ids of an update go into its address, so they go in groups
const GROUP_SIZE = 200;

// A post that is posted gets the date and time in India now, any other status clears them
function toStatusColumns(status) {
  const isPosted = status === "posted";
  return { status, posted_date: isPosted ? dateInIndia() : null, posted_time: isPosted ? timeInIndia() : null };
}

// Change only the status
export async function updatePostStatus(req, res) {
  const { status } = req.body;
  if (!isPostStatus(status)) return res.status(400).json(PICK_A_STATUS);
  await savePost(res, req.params.id, toStatusColumns(status));
}

// Change the status of several posts: { ids, status }. Answers how many changed. Row level security skips the posts
// that are not allowed. Those that have the status already are skipped too, so a posted post keeps its posted date
export async function updatePostStatuses(req, res) {
  const { ids, status } = req.body;
  if (!isIdList(ids) || !ids.length) return res.status(400).json({ error: "Select at least one post." });
  if (!isPostStatus(status)) return res.status(400).json(PICK_A_STATUS);

  const columns = toStatusColumns(status);
  let changed = 0;
  for (let from = 0; from < ids.length; from += GROUP_SIZE) {
    const { data } = await res.locals.supabase
      .from("dc_posts")
      .update(columns)
      .in("id", ids.slice(from, from + GROUP_SIZE))
      .neq("status", status)
      .select("id")
      .throwOnError();
    changed += data.length;
  }
  if (changed === 0) return res.status(404).json(NONE_CHANGED);
  res.json({ changed });
}

// Update the row and answer with the changed post
async function savePost(res, id, columns) {
  const { data } = await res.locals.supabase
    .from("dc_posts")
    .update(columns)
    .eq("id", id)
    .select(POST_COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(POST_NOT_FOUND);
  res.json(toPost(data));
}
