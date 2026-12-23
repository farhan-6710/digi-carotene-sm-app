import { showToast } from "@/utils/shared/showToast";

const APPROVAL_SENT = "Approval request sent to the project manager and admins.";

// The toast after adding posts: how many became posts, and how many wait for approval
export function postsSavedToast(created, requested) {
  if (requested === 0) {
    return { type: "success", message: created > 1 ? `${created} posts added.` : "Post added." };
  }
  if (created === 0) {
    return {
      type: "info",
      message: requested > 1 ? `${requested} approval requests sent to the project manager and admins.` : APPROVAL_SENT,
    };
  }
  return { type: "success", message: `${created === 1 ? "1 post" : `${created} posts`} added. ${requested} sent for approval, because the time is over.` };
}

// Tell how many posts were added, and how many wait for approval
export function showPostsSavedToast(created, requested) {
  const { type, message } = postsSavedToast(created, requested);
  showToast(type, message);
}
