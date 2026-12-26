import { toNewPostColumns } from "./postColumns";

export const POST_REQUEST_TABLE = "dc_post_approval_requests";

// What is kept of a post that waits for approval. The names are those of the requests already in the database
function toSavedPost({ projectId, postTitle, postType, socials, postLinks, toBePostedOn, posted, status }) {
  return { projectId, postTitle, postType, socials, postLinks, toBePostedOn, posted, status };
}

// Save a post as a request that someone with that permission has to approve
export async function createPostApproval(supabase, { post, requesterId }) {
  await supabase
    .from(POST_REQUEST_TABLE)
    .insert({
      status: "pending",
      project_id: post.projectId,
      requested_by_team_member_id: requesterId,
      post_payload: toSavedPost(post),
    })
    .throwOnError();
}

// Create the post of an approved request, and return its id
export async function insertPost(supabase, post) {
  const { data } = await supabase.from("dc_posts").insert(toNewPostColumns(post)).select("id").single().throwOnError();
  return data.id;
}

// Save the review, but only when nobody else was first. False when the request is no longer pending
export async function saveReview(supabase, id, columns) {
  const { data } = await supabase
    .from(POST_REQUEST_TABLE)
    .update(columns)
    .eq("id", id)
    .eq("status", "pending")
    .select("id")
    .throwOnError();
  return data.length > 0;
}
