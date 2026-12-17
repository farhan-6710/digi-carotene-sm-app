import { useCallback, useMemo } from "react";
import { canAccessApprovalsSection } from "@/features/post-approvals/utils/postApprovalRules";
import { TeamReviewerAccessContext } from "@/features/post-approvals/providers/teamReviewerAccessContext";
import { REVIEWER_ACCESS_RELOAD_EVENTS } from "@/features/post-approvals/constants/postApprovals";
import { countPendingApprovalsForReviewer, managesAnyProject } from "@/services/posts/postApprovalsService";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useFetch } from "@/shared/hooks/useFetch";
import { useWindowEvents } from "@/shared/hooks/useWindowEvents";
import type { ReviewerAccess, TeamReviewerAccessProviderProps } from "@/features/post-approvals/types/types";

const NO_ACCESS: ReviewerAccess = { managesProject: false, canReview: false, pendingCount: 0 };

export function TeamReviewerAccessProvider({ children }: TeamReviewerAccessProviderProps) {
  const { teamMemberId, teamRole } = useAuth();
  const load = useCallback(async (): Promise<ReviewerAccess> => {
    if (!teamMemberId || !teamRole) return NO_ACCESS;
    try {
      const managesProject = await managesAnyProject(teamMemberId);
      const canReview = canAccessApprovalsSection(teamRole, managesProject);
      const pendingCount = canReview ? await countPendingApprovalsForReviewer(teamMemberId, teamRole) : 0;
      return { managesProject, canReview, pendingCount };
    } catch {
      return NO_ACCESS;
    }
  }, [teamMemberId, teamRole]);
  const { data: access, reload } = useFetch(load, NO_ACCESS);
  const reloadOnEvent = useCallback(() => void reload(), [reload]);
  useWindowEvents(REVIEWER_ACCESS_RELOAD_EVENTS, reloadOnEvent);

  const value = useMemo(() => ({ ...access, reload }), [access, reload]);

  return (
    <TeamReviewerAccessContext.Provider value={value}>
      {children}
    </TeamReviewerAccessContext.Provider>
  );
}
