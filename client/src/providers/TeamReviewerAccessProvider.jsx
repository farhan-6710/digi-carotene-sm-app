import { useCallback, useMemo } from "react";
import { canAccessApprovalsSection } from "@/utils/posts/postApprovalRules";
import { TeamReviewerAccessContext } from "@/providers/teamReviewerAccessContext";
import { REVIEWER_ACCESS_RELOAD_EVENTS } from "@/constants/posts/postApprovals";
import { countPendingApprovalsForReviewer, managesAnyProject } from "@/services/posts/postApprovalsService";
import { useAuth } from "@/hooks/auth/useAuth";
import { useFetch } from "@/hooks/shared/useFetch";
import { useWindowEvents } from "@/hooks/shared/useWindowEvents";

const NO_ACCESS = { managesProject: false, canReview: false, pendingCount: 0 };

export function TeamReviewerAccessProvider({ children }) {
  const { teamMemberId, teamRole } = useAuth();
  const load = useCallback(async () => {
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
