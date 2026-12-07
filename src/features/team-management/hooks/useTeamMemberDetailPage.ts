import { useState } from "react";

import { encodeProjectKey } from "@/features/sm-projects/utils/projectKindUtils";
import { useTeamMemberDetailQuery } from "@/features/team-management/hooks/useTeamMemberDetailQuery";
import { useTeamMemberDialog } from "@/features/team-management/hooks/useTeamMemberDialog";
import { useTeamMemberPlanActions } from "@/features/team-management/hooks/useTeamMemberPlanActions";
import { useTeamMemberProjectActions } from "@/features/team-management/hooks/useTeamMemberProjectActions";
import { usePermissions } from "@/shared/hooks/usePermissions";

/** Data, seat actions and dialogs for the team member detail page. */
export function useTeamMemberDetailPage(memberId: string) {
  const { can } = usePermissions();
  const [isAssignProjectOpen, setIsAssignProjectOpen] = useState(false);
  const [isAssignPlanOpen, setIsAssignPlanOpen] = useState(false);
  const detail = useTeamMemberDetailQuery(memberId);
  const { reload, setError } = detail;
  const projectActions = useTeamMemberProjectActions({ memberId, reload, setError });
  const planActions = useTeamMemberPlanActions({ memberId, reload, setError });
  const memberDialog = useTeamMemberDialog({ reload, setError });

  // Projects and plans the member already works on, hidden from the assign pickers.
  const activeProjectKeys = [
    ...detail.activeAssignments.map((row) => encodeProjectKey(row.project_kind, row.project_id)),
    ...detail.managedProjects.map((project) => encodeProjectKey(project.project_kind, project.id)),
  ];
  const activePlanIds = [
    ...detail.activePlanAssignments.map((row) => row.production_plan_id),
    ...detail.roleAssignedPlans.map((plan) => plan.id),
  ];

  return {
    ...detail,
    canManageTeam: can("team.update"),
    projectActions,
    planActions,
    memberDialog,
    activeProjectKeys,
    activePlanIds,
    isAssignProjectOpen,
    setIsAssignProjectOpen,
    isAssignPlanOpen,
    setIsAssignPlanOpen,
  };
}
