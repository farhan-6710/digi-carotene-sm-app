import { createPostApprovalRequest } from "@/services/posts/postApprovalRequestService";
import { createPost } from "@/services/posts/postMutationsService";

/** Creates each post, or an approval request for steps that need one. Returns the counts. */
export async function runPostSaveSteps(steps, teamMemberId) {
  let created = 0;
  let requested = 0;
  for (const step of steps) {
    if (step.needsApproval && teamMemberId) {
      await createPostApprovalRequest(step.payload, teamMemberId);
      requested += 1;
    } else {
      await createPost(step.payload);
      created += 1;
    }
  }
  return { created, requested };
}
