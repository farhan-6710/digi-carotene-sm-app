import type {
  CreatePostApprovalRequestInput,
  PostApprovalRequest,
} from "@/features/post-approvals/types/types";
import { mapDbRowToPostApprovalRequest } from "@/features/post-approvals/utils/postApprovalDb";
import { notifyPostApprovalsUpdated } from "@/features/post-approvals/utils/postApprovalsEvents";
import { DB } from "@/services/db";
import { createNotifications } from "@/services/notifications/notificationsService";
import { supabase } from "@/services/supabaseClient";
import { fetchAdminTeamMembers } from "@/services/team/teamMembersService";

/** Admins and the project manager (not the requester) get an inbox alert. */
async function createApprovalNotifications(
  request: PostApprovalRequest,
): Promise<void> {
  const admins = await fetchAdminTeamMembers();
  const recipientIds = new Set<string>(admins.map((admin) => admin.id));

  if (request.project_manager_id) {
    recipientIds.add(request.project_manager_id);
  }

  recipientIds.delete(request.requested_by_team_member_id);

  const requesterName = request.requested_by_name ?? "A teammate";
  const projectLabel =
    request.client_name && request.project_name
      ? `${request.client_name} · ${request.project_name}`
      : (request.project_name ?? "a project");
  const postLabel = request.post_payload.postTitle?.trim() || "Untitled post";

  await createNotifications(
    [...recipientIds].map((recipientTeamMemberId) => ({
      recipientTeamMemberId,
      notificationType: "approval" as const,
      title: "Post approval requested",
      message: `${requesterName} requested approval for “${postLabel}” on ${projectLabel}.`,
      relatedId: request.id,
    })),
  );
}

export async function createPostApprovalRequest(
  input: CreatePostApprovalRequestInput,
  requestedByTeamMemberId: string,
): Promise<PostApprovalRequest> {
  const { data, error } = await supabase
    .from(DB.POST_APPROVAL_REQUESTS.TABLE)
    .insert({
      status: "pending",
      project_id: input.projectId,
      requested_by_team_member_id: requestedByTeamMemberId,
      post_payload: input,
    })
    .select(DB.POST_APPROVAL_REQUESTS.SELECT)
    .single();

  if (error) {
    throw new Error(error.message ?? "Failed to submit approval request.");
  }

  const request = mapDbRowToPostApprovalRequest(data);

  try {
    await createApprovalNotifications(request);
  } catch {
    // Approval request already saved; inbox alert is best-effort for V1.
  }

  notifyPostApprovalsUpdated();
  return request;
}
