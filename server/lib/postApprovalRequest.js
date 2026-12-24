import { saveNotifications } from "./saveNotifications";

// What is kept of a post that waits for approval. The names are those of the requests already in the database
function toSavedPost({ projectId, postTitle, postType, socials, postLinks, toBePostedOn, posted, status }) {
  return { projectId, postTitle, postType, socials, postLinks, toBePostedOn, posted, status };
}

// Tell every admin and the project manager about a new request, but not the person who made it
async function notifyReviewers(supabase, { request, post, project, requesterId }) {
  const { data: admins } = await supabase.from("dc_team_members").select("id").eq("team_role", "admin").throwOnError();
  const reviewerIds = new Set([...admins.map((admin) => admin.id), project.manager_id]);
  const recipientIds = [...reviewerIds].filter((id) => id && id !== requesterId);
  if (recipientIds.length === 0) return;

  const requester = request.requester?.member_name ?? "A teammate";
  const title = post.postTitle?.trim() || "Untitled post";
  const clientName = project.clients?.client_name;
  const projectName = clientName ? `${clientName} · ${project.project_name}` : project.project_name;

  const notifications = recipientIds.map((recipient_team_member_id) => ({
    recipient_team_member_id,
    notification_type: "approval",
    title: "Post approval requested",
    message: `${requester} requested approval for “${title}” on ${projectName}.`,
    related_id: request.id,
  }));
  await saveNotifications(supabase, notifications);
}

// Save a post as a request that an admin or the project manager has to approve, and tell them
export async function createPostApproval(supabase, { post, project, requesterId }) {
  const { data: request } = await supabase
    .from("dc_post_approval_requests")
    .insert({
      status: "pending",
      project_id: post.projectId,
      requested_by_team_member_id: requesterId,
      post_payload: toSavedPost(post),
    })
    .select("id, requester:dc_team_members!requested_by_team_member_id ( member_name )")
    .single()
    .throwOnError();

  // The request is saved, so a failed notification is only logged
  try {
    await notifyReviewers(supabase, { request, post, project, requesterId });
  } catch (error) {
    console.error(`Could not notify the reviewers: ${error.code} ${error.message}`);
  }
}

// Mark the notifications of all reviewers as read. The review is saved, so a failure is only logged
export async function clearNotifications(supabase, requestId) {
  const { error } = await supabase
    .from("dc_notifications")
    .update({ status: "read", read_at: new Date().toISOString() })
    .eq("related_id", requestId)
    .eq("status", "unread");
  if (error) console.error(`Could not clear the notifications: ${error.code} ${error.message}`);
}
