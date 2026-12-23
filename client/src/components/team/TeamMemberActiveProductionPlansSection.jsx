import { TeamMemberAssignmentsCard } from "@/components/team/TeamMemberAssignmentsCard";
import { PRODUCTION_PLAN_ROLE_LABELS } from "@/constants/team/productionPlanRoles";
import { endPlanAssignment } from "@/services/production-plans/planAssignmentsService";
import {
  formatAssignmentDate,
  getAssignmentPlanName,
} from "@/utils/team/teamMemberAssignmentUtils";
import { getProductionPlanDisplayLabel } from "@/utils/production-plans/productionPlanFormUtils";

// The production plans a team member works on, manages or shoots
export function TeamMemberActiveProductionPlansSection({
  memberId,
  assignments,
  roleAssignments,
  canManage,
  onAssignClick,
}) {
  const items = [
    ...roleAssignments.map((plan) => ({
      key: `${plan.role}-${plan.id}`,
      label: getProductionPlanDisplayLabel(plan),
      meta: PRODUCTION_PLAN_ROLE_LABELS[plan.role],
    })),
    ...assignments.map((assignment) => {
      const since = formatAssignmentDate(assignment.started_at);
      return {
        key: assignment.id,
        label: getAssignmentPlanName(assignment),
        meta: `Since ${since}`,
        endDescription: `Stop active work on "${getAssignmentPlanName(assignment)}"? Assigned since ${since}.`,
      };
    }),
  ];

  return (
    <TeamMemberAssignmentsCard
      memberId={memberId}
      title="Active production plans"
      description={
        canManage
          ? "Tap a plan assignment to end it. Manager and shoot incharge roles are edited from Production Planner."
          : "Production plans this team member is currently assigned to."
      }
      assignLabel="Assign plans"
      emptyMessage="No active production plans yet. Assign a plan to get started."
      endTitle="End plan assignment?"
      fallbackEndDescription="Stop this plan assignment?"
      items={items}
      canManage={canManage}
      onAssignClick={onAssignClick}
      endAssignment={endPlanAssignment}
      endedMessage="Plan assignment ended successfully."
    />
  );
}
