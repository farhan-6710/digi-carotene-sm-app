import { AnimatePresence } from "framer-motion";

import { AssignPlansSheet } from "@/components/team/AssignPlansSheet";
import { AssignProjectsSheet } from "@/components/team/AssignProjectsSheet";
import { TeamMemberWorkCard } from "@/components/team/TeamMemberWorkCard";
import { endPlanAssignment } from "@/services/production-plans/planAssignmentsService";
import { endProjectAssignment } from "@/services/projects/projectAssignmentsService";
import { encodeProjectKey, parseProjectKey } from "@/utils/projects/projectKindUtils";
import { toPlanRows, toProjectRows } from "@/utils/team/teamMemberAssignmentUtils";

// key: of a row made by toProjectRows
function endProjectWork(key) {
  const { kind, id } = parseProjectKey(key);
  return endProjectAssignment(kind, id);
}

// What a team member works on now, projects and plans, with the sheets to assign more.
// openSheet: "projects", "plans" or null
export function TeamMemberWork({ member, projects, plans, canManage, openSheet, onOpenSheet }) {
  const closeSheet = () => onOpenSheet(null);

  return (
    <>
      <TeamMemberWorkCard
        memberId={member.id}
        title="Projects"
        emptyMessage="They work on no projects now."
        assignWhat="projects"
        rows={toProjectRows(projects)}
        canManage={canManage}
        onAssign={() => onOpenSheet("projects")}
        endAssignment={endProjectWork}
      />
      <TeamMemberWorkCard
        memberId={member.id}
        title="Production plans"
        emptyMessage="They work on no production plans now."
        assignWhat="plans"
        rows={toPlanRows(plans)}
        canManage={canManage}
        onAssign={() => onOpenSheet("plans")}
        endAssignment={endPlanAssignment}
      />

      <AnimatePresence>
        {openSheet === "projects" ? (
          <AssignProjectsSheet
            key="projects"
            member={member}
            currentProjectKeys={[
              ...projects.assignments.map((row) => encodeProjectKey(row.project_kind, row.project_id)),
              ...projects.managedProjects.map((project) => encodeProjectKey(project.project_kind, project.id)),
            ]}
            onClose={closeSheet}
          />
        ) : null}
        {openSheet === "plans" ? (
          <AssignPlansSheet
            key="plans"
            member={member}
            currentPlanIds={[
              ...plans.planAssignments.map((row) => row.production_plan_id),
              ...plans.roleAssignedPlans.map((plan) => plan.id),
            ]}
            onClose={closeSheet}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
