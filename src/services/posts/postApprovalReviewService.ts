import type { PostApprovalRequest } from "@/features/post-approvals/types/types";
import { mapDbRowToPostApprovalRequest } from "@/features/post-approvals/utils/postApprovalDb";
import type { PostApprovalRequestRow } from "@/features/post-approvals/types/postApprovalRows";
import { notifyPostApprovalsUpdated } from "@/features/post-approvals/utils/postApprovalsEvents";
import { DB } from "@/services/db";
import { markNotificationsReadByRelatedId } from "@/services/notifications/notificationsService";
import { createPost } from "@/services/posts/postMutationsService";
import { supabase } from "@/services/supabaseClient";

/** After approve / reject: clear the inbox alert (best-effort) and tell open pages to refresh. */
async function finishReview(requestId: string, row: PostApprovalRequestRow): Promise<PostApprovalRequest> {
  try {
    await markNotificationsReadByRelatedId(requestId);
  } catch {
    // Review succeeded; clearing inbox is best-effort.
  }
  notifyPostApprovalsUpdated();
  return mapDbRowToPostApprovalRequest(row);
}

export async function approvePostApprovalRequest(
  requestId: string,
  reviewerTeamMemberId: string,
): Promise<PostApprovalRequest> {
  const { data: existing, error: fetchError } = await supabase
    .from(DB.POST_APPROVAL_REQUESTS.TABLE)
    .select(DB.POST_APPROVAL_REQUESTS.SELECT)
    .eq("id", requestId)
    .eq("status", "pending")
    .maybeSingle();

  if (fetchError) {
    throw new Error(fetchError.message ?? "Failed to load approval request.");
  }

  if (!existing) {
    throw new Error("Approval request is no longer pending.");
  }

  const payload = mapDbRowToPostApprovalRequest(existing).post_payload;
  const post = await createPost(payload);

  const { data, error } = await supabase
    .from(DB.POST_APPROVAL_REQUESTS.TABLE)
    .update({
      status: "approved",
      reviewed_by_team_member_id: reviewerTeamMemberId,
      reviewed_at: new Date().toISOString(),
      approved_post_id: post.id,
    })
    .eq("id", requestId)
    .eq("status", "pending")
    .select(DB.POST_APPROVAL_REQUESTS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to approve request.");
  return finishReview(requestId, data);
}

export async function rejectPostApprovalRequest(
  requestId: string,
  reviewerTeamMemberId: string,
  rejectionReason?: string,
): Promise<PostApprovalRequest> {
  const { data, error } = await supabase
    .from(DB.POST_APPROVAL_REQUESTS.TABLE)
    .update({
      status: "rejected",
      reviewed_by_team_member_id: reviewerTeamMemberId,
      reviewed_at: new Date().toISOString(),
      rejection_reason: rejectionReason?.trim() || null,
    })
    .eq("id", requestId)
    .eq("status", "pending")
    .select(DB.POST_APPROVAL_REQUESTS.SELECT)
    .single();

  if (error) throw new Error(error.message ?? "Failed to reject request.");
  return finishReview(requestId, data);
}
