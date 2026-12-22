import { format } from "date-fns";

import { projectKindLabel } from "@/features/sm-projects/utils/projectKindUtils";

function isActiveAssignment(assignment) {
  return assignment.ended_at === null;
}

export function splitMemberAssignments(assignments) {
  const active = assignments.filter(isActiveAssignment);
  const past = assignments.filter((assignment) => !isActiveAssignment(assignment));
  return { active, past };
}

export function formatAssignmentDate(value) {
  if (!value) {
    return "—";
  }

  return format(new Date(value), "MMM d, yyyy");
}

export function formatAssignmentPeriod(startedAt, endedAt) {
  const start = formatAssignmentDate(startedAt);

  if (!endedAt) {
    return `${start} → not ended yet`;
  }

  return `${start} → ${formatAssignmentDate(endedAt)}`;
}

export function getAssignmentProjectName(assignment) {
  const projectName = assignment.projects?.project_name ?? "Unknown project";
  const clientName = assignment.projects?.clients?.client_name;

  return clientName ? `${projectName} (${clientName})` : projectName;
}

export function getManagedProjectLabel(project) {
  const clientName = project.clients?.client_name;
  return clientName
    ? `${project.project_name} (${clientName})`
    : project.project_name;
}

export function getAssignmentKindMeta(assignment) {
  return projectKindLabel(assignment.project_kind);
}

export function getManagedProjectKindMeta(project) {
  return `${projectKindLabel(project.project_kind)} · Project manager`;
}

export function splitMemberPlanAssignments(assignments) {
  const active = assignments.filter((assignment) => assignment.ended_at === null);
  const past = assignments.filter((assignment) => assignment.ended_at !== null);
  return { active, past };
}

export function getAssignmentPlanName(assignment) {
  const planName = assignment.production_plans?.plan_name ?? "Unknown plan";
  const clientName = assignment.production_plans?.clients?.client_name;
  return clientName ? `${planName} (${clientName})` : planName;
}

export function getPlanRoleAssignmentLabel(plan) {
  const clientName = plan.clients?.client_name;
  return clientName ? `${plan.plan_name} (${clientName})` : plan.plan_name;
}
