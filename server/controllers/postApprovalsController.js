import { cleanText } from "../lib/cleanText";
import { getAllRows } from "../lib/getAllRows";
import { clearNotifications } from "../lib/postApprovalRequest";
import { findPostProblem, toNewPostColumns } from "../lib/postColumns";
import { getTeamMember } from "../lib/signedInUser";

const TABLE = "dc_post_approval_requests";

// !inner: a filter on the project also leaves out the requests of other projects
const COLUMNS = `id, project_id, post_payload, created_at,
  projects:dc_sm_projects!inner ( project_name, manager_id, clients:dc_clients ( client_name ) ),
  requester:dc_team_members!requested_by_team_member_id ( member_name )`;

const NOT_ALLOWED = { error: "You don't have permission to do that." };
const NOT_PENDING = { error: "Approval request is no longer pending." };

const selectPending = (supabase) => supabase.from(TABLE).select(COLUMNS).eq("status", "pending");

// Only the requests this member may review: all for an admin, else those of the projects they manage
function onlyReviewable(query, member) {
  return member.team_role === "admin" ? query : query.eq("projects.manager_id", member.id);
}

// A request with the names it is shown with, instead of their rows
function toApproval({ id, post_payload, created_at, projects, requester }) {
  return {
    id,
    post_payload,
    created_at,
    project_name: projects.project_name,
    client_name: projects.clients?.client_name ?? null,
    requested_by_name: requester?.member_name ?? null,
  };
}

// Get the requests that wait for this member's review, oldest first
export async function getPostApprovals(_req, res) {
  const member = await getTeamMember(res.locals);
  if (!member) return res.json([]);

  const query = selectPending(res.locals.supabase).order("created_at").order("id");
  const requests = await getAllRows(onlyReviewable(query, member));
  res.json(requests.map(toApproval));
}

// Count the requests that wait for this member's review, for the bell
export async function getPostApprovalsCount(_req, res) {
  const member = await getTeamMember(res.locals);
  if (!member) return res.json({ count: 0 });

  // head: only the number, no rows, so it is also right above 1,000
  const query = res.locals.supabase
    .from(TABLE)
    .select("id, projects:dc_sm_projects!inner ( manager_id )", { count: "exact", head: true })
    .eq("status", "pending");
  const { count } = await onlyReviewable(query, member).throwOnError();
  res.json({ count: count ?? 0 });
}

// Approve or reject a request: { status: "approved" } or { status: "rejected", rejection_reason }
export async function reviewPostApproval(req, res) {
  const { status, rejection_reason } = req.body;
  if (!["approved", "rejected"].includes(status)) return res.status(400).json({ error: "Approve or reject the request." });

  const { supabase } = res.locals;
  const member = await getTeamMember(res.locals);
  if (!member) return res.status(403).json(NOT_ALLOWED);
  const { data: request } = await selectPending(supabase).eq("id", req.params.id).maybeSingle().throwOnError();
  if (!request) return res.status(409).json(NOT_PENDING);
  const isReviewer = member.team_role === "admin" || request.projects.manager_id === member.id;
  if (!isReviewer) return res.status(403).json(NOT_ALLOWED);

  // The post goes on the project of the request, which is the one the reviewer sees
  const post = { ...request.post_payload, projectId: request.project_id };
  const isApproved = status === "approved";
  const problem = isApproved ? findPostProblem(post) : null;
  if (problem) return res.status(400).json({ error: problem });

  // An approved request becomes a post first, and then the review is saved
  const postId = isApproved ? await insertPost(supabase, post) : null;
  const isSaved = await saveReview(supabase, request.id, {
    status,
    reviewed_by_team_member_id: member.id,
    reviewed_at: new Date().toISOString(),
    approved_post_id: postId,
    rejection_reason: isApproved ? null : cleanText(rejection_reason),
  });
  if (!isSaved) {
    // Someone else reviewed it at the same moment, so this post is one too many
    if (postId) await supabase.from("dc_posts").delete().eq("id", postId).throwOnError();
    return res.status(409).json(NOT_PENDING);
  }

  await clearNotifications(supabase, request.id);
  res.json({ success: true });
}

// Create the post of an approved request, and return its id
async function insertPost(supabase, post) {
  const { data } = await supabase.from("dc_posts").insert(toNewPostColumns(post)).select("id").single().throwOnError();
  return data.id;
}

// Save the review, but only when nobody else was first. False when the request is no longer pending
async function saveReview(supabase, id, columns) {
  const { data } = await supabase
    .from(TABLE)
    .update(columns)
    .eq("id", id)
    .eq("status", "pending")
    .select("id")
    .throwOnError();
  return data.length > 0;
}
