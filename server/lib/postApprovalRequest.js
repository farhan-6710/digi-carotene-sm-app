// What is kept of a post that waits for approval. The names are those of the requests already in the database
function toSavedPost({ projectId, postTitle, postType, socials, postLinks, toBePostedOn, posted, status }) {
  return { projectId, postTitle, postType, socials, postLinks, toBePostedOn, posted, status };
}

// Save a post as a request that an admin or the project manager has to approve
export async function createPostApproval(supabase, { post, requesterId }) {
  await supabase
    .from("dc_post_approval_requests")
    .insert({
      status: "pending",
      project_id: post.projectId,
      requested_by_team_member_id: requesterId,
      post_payload: toSavedPost(post),
    })
    .throwOnError();
}
