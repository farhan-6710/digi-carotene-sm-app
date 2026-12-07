import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type { PostApprovalRequest } from "@/features/post-approvals/types/types";
import { mapDbRowToPostApprovalRequest } from "@/features/post-approvals/utils/postApprovalDb";
import { canReviewPostApprovalRequest } from "@/features/post-approvals/utils/postApprovalRules";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";

export async function fetchPendingApprovalsForReviewer(
  teamMemberId: string,
  teamRole: TeamMemberRole,
): Promise<PostApprovalRequest[]> {
  const { data, error } = await supabase
    .from(DB.POST_APPROVAL_REQUESTS.TABLE)
    .select(DB.POST_APPROVAL_REQUESTS.SELECT)
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (error) throw error;

  const requests = (data ?? []).map((row) => mapDbRowToPostApprovalRequest(row));

  return requests.filter((request) =>
    canReviewPostApprovalRequest(teamRole, teamMemberId, request.project_manager_id),
  );
}

export async function fetchPendingApprovalsByIds(
  requestIds: string[],
): Promise<PostApprovalRequest[]> {
  if (requestIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from(DB.POST_APPROVAL_REQUESTS.TABLE)
    .select(DB.POST_APPROVAL_REQUESTS.SELECT)
    .in("id", requestIds)
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (data ?? []).map((row) => mapDbRowToPostApprovalRequest(row));
}

export async function countPendingApprovalsForReviewer(
  teamMemberId: string,
  teamRole: TeamMemberRole,
): Promise<number> {
  if (teamRole === "admin") {
    const { count, error } = await supabase
      .from(DB.POST_APPROVAL_REQUESTS.TABLE)
      .select("id", { count: "exact", head: true })
      .eq("status", "pending");

    if (error) throw error;

    return count ?? 0;
  }

  if (teamRole === "manager") {
    const { count, error } = await supabase
      .from(DB.POST_APPROVAL_REQUESTS.TABLE)
      .select("id, projects!inner(manager_id)", { count: "exact", head: true })
      .eq("status", "pending")
      .eq("projects.manager_id", teamMemberId);

    if (error) throw error;

    return count ?? 0;
  }

  return 0;
}

export async function managesAnyProject(teamMemberId: string): Promise<boolean> {
  const { count, error } = await supabase
    .from(DB.PROJECTS.TABLE)
    .select("id", { count: "exact", head: true })
    .eq("manager_id", teamMemberId);

  if (error) throw error;

  return (count ?? 0) > 0;
}
