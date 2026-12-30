import { emailPostApprovers } from "../lib/emails/approvalEmails";
import { sendInBackground } from "../lib/emails/emailTeam";
import { isPastInIndia } from "../lib/indiaTime";
import { findPostProject } from "../lib/projects/ownProjects";
import {
  findPostProblem,
  POST_COLUMNS,
  POST_NOT_FOUND,
  toNewPostColumns,
  toPost,
  toPostColumns,
} from "../lib/postColumns";
import { can } from "../lib/permissions";
import { getTeamMember } from "../lib/signedInUser";

const NOT_ALLOWED = { error: "You don't have permission to do that." };
const WRONG_PROJECT = { error: "Please select a valid project or create one first." };

// What is kept of a post that waits for approval. The names are those of the requests already in the database
function toWaitingPost({ projectId, postTitle, postType, socials, postLinks, toBePostedOn, posted, status }) {
  return { projectId, postTitle, postType, socials, postLinks, toBePostedOn, posted, status };
}

// Create a post. When someone who can't approve posts picks a time that is over, it becomes an approval request
// instead, and the answer is { needs_approval: true }. Content moved from a production plan needs no approval
export async function createPost(req, res) {
  const post = req.body;
  const problem = findPostProblem(post);
  if (problem) return res.status(400).json({ error: problem });

  const { supabase } = res.locals;
  const member = await getTeamMember(res.locals);
  if (!can(member, "posts.create")) return res.status(403).json(NOT_ALLOWED);
  if (!(await findPostProject(supabase, member, post.projectId))) return res.status(400).json(WRONG_PROJECT);

  // The database checks this rule too, and that the content is really from a plan
  const isBackdated = isPastInIndia(post.toBePostedOn);
  if (!can(member, "posts.approve") && isBackdated && !post.sourceProductionPlanItemId) {
    await supabase
      .from("dc_post_approval_requests")
      .insert({
        status: "pending",
        project_id: post.projectId,
        requested_by_team_member_id: member.id,
        post_payload: toWaitingPost(post),
      })
      .throwOnError();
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

  const { data } = await res.locals.supabase
    .from("dc_posts")
    .update(toPostColumns(req.body))
    .eq("id", req.params.id)
    .select(POST_COLUMNS)
    .maybeSingle()
    .throwOnError();
  if (!data) return res.status(404).json(POST_NOT_FOUND);
  res.json(toPost(data));
}
