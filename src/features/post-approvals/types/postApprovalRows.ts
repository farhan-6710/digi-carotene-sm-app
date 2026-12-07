import type { PostApprovalPayload, PostApprovalRequest } from "@/features/post-approvals/types/types";

export type PostApprovalRequestRow = {
  id: string;
  status: PostApprovalRequest["status"];
  project_id: string;
  requested_by_team_member_id: string;
  reviewed_by_team_member_id: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  approved_post_id: string | null;
  post_payload: PostApprovalPayload;
  created_at: string;
  projects:
    | {
        project_name: string;
        manager_id: string;
        clients: { client_name: string } | { client_name: string }[] | null;
      }
    | {
        project_name: string;
        manager_id: string;
        clients: { client_name: string } | { client_name: string }[] | null;
      }[]
    | null;
  requester:
    | { member_name: string }
    | { member_name: string }[]
    | null;
};
