import { format } from "date-fns";

import { PRODUCTION_PLAN_ROLE_LABELS } from "@/constants/team/productionPlanRoles";
import { buildDevProjectDetailPath } from "@/constants/routes/devProjectsRoutes";
import { buildOtherProjectDetailPath } from "@/constants/routes/otherProjectsRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { encodeProjectKey, projectKindLabel } from "@/utils/projects/projectKindUtils";

const PROJECT_PAGES = { sm: buildProjectDetailPath, dev: buildDevProjectDetailPath, other: buildOtherProjectDetailPath };

// With spaces that never break, so a narrow screen does not show "Dec 3," and "2026" on two lines
const formatDay = (value) => format(new Date(value), "MMM d, yyyy").replaceAll(" ", "\u00a0");
const joinText = (...parts) => parts.filter(Boolean).join(" · ");

// "Since Dec 3, 2026", or "Dec 3, 2026 – Dec 20, 2026" once it has ended
export function formatAssignmentPeriod(startedAt, endedAt) {
  return endedAt ? `${formatDay(startedAt)} – ${formatDay(endedAt)}` : `Since\u00a0${formatDay(startedAt)}`;
}

// The projects on the team member page, as rows: { key, to, name, detail, canEnd }. Those they manage come first.
// A project that they manage has no seat to end
export function toProjectRows({ assignments, managedProjects }) {
  return [
    ...managedProjects.map((project) => ({
      key: `manager-${encodeProjectKey(project.project_kind, project.id)}`,
      to: PROJECT_PAGES[project.project_kind](project.id),
      name: project.project_name,
      detail: joinText(project.clients?.client_name, projectKindLabel(project.project_kind), "Project manager"),
      canEnd: false,
    })),
    ...assignments.map((assignment) => ({
      key: encodeProjectKey(assignment.project_kind, assignment.id),
      to: PROJECT_PAGES[assignment.project_kind](assignment.project_id),
      name: assignment.projects?.project_name ?? "Unknown project",
      detail: joinText(
        assignment.projects?.clients?.client_name,
        projectKindLabel(assignment.project_kind),
        formatAssignmentPeriod(assignment.started_at, assignment.ended_at),
      ),
      canEnd: assignment.ended_at === null,
    })),
  ];
}

// The production plans on the team member page, as the same kind of rows
export function toPlanRows({ planAssignments, roleAssignedPlans }) {
  return [
    ...roleAssignedPlans.map((plan) => ({
      key: `${plan.role}-${plan.id}`,
      to: buildProductionPlanDetailPath(plan.id),
      name: plan.plan_name,
      detail: joinText(plan.clients?.client_name, PRODUCTION_PLAN_ROLE_LABELS[plan.role]),
      canEnd: false,
    })),
    ...planAssignments.map((assignment) => ({
      key: assignment.id,
      to: buildProductionPlanDetailPath(assignment.production_plan_id),
      name: assignment.production_plans?.plan_name ?? "Unknown plan",
      detail: joinText(
        assignment.production_plans?.clients?.client_name,
        formatAssignmentPeriod(assignment.started_at, assignment.ended_at),
      ),
      canEnd: assignment.ended_at === null,
    })),
  ];
}
