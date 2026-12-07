import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { canAccessApprovalsSection } from "@/features/post-approvals/utils/postApprovalRules";
import { TeamReviewerAccessContext } from "@/features/post-approvals/providers/teamReviewerAccessContext";
import { POST_APPROVALS_UPDATED_EVENT } from "@/features/post-approvals/constants/postApprovals";
import {
  countPendingApprovalsForReviewer,
  managesAnyProject,
} from "@/services/posts/postApprovalsService";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useWindowEvents } from "@/shared/hooks/useWindowEvents";

const RELOAD_EVENTS = [POST_APPROVALS_UPDATED_EVENT];

export function TeamReviewerAccessProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { teamMemberId, teamRole } = useAuth();
  const [managesProject, setManagesProject] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const reload = useCallback(async () => {
    if (!teamMemberId || !teamRole) {
      setManagesProject(false);
      setCanReview(false);
      setPendingCount(0);
      return;
    }

    try {
      const manages = await managesAnyProject(teamMemberId);
      const hasAccess = canAccessApprovalsSection(teamRole, manages);

      setManagesProject(manages);
      setCanReview(hasAccess);

      if (!hasAccess) {
        setPendingCount(0);
        return;
      }

      setPendingCount(
        await countPendingApprovalsForReviewer(teamMemberId, teamRole),
      );
    } catch {
      setManagesProject(false);
      setCanReview(false);
      setPendingCount(0);
    }
  }, [teamMemberId, teamRole]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);
  const reloadOnEvent = useCallback(() => void reload(), [reload]);
  useWindowEvents(RELOAD_EVENTS, reloadOnEvent);

  const value = useMemo(
    () => ({ managesProject, canReview, pendingCount, reload }),
    [canReview, managesProject, pendingCount, reload],
  );

  return (
    <TeamReviewerAccessContext.Provider value={value}>
      {children}
    </TeamReviewerAccessContext.Provider>
  );
}
