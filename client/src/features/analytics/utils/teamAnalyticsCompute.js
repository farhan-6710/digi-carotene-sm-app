import {
  TEAM_MEMBER_ROLES,
  TEAM_MEMBER_ROLE_LABELS,
} from "@/features/team-management/constants/teamMemberRoles";

const ROLE_COLORS = {
  sm_executive: "var(--chart-1)",
  editor: "var(--chart-2)",
  manager: "var(--chart-3)",
  admin: "var(--chart-4)",
  sales_manager: "var(--chart-5)",
  sales_executive: "var(--chart-1)",
};

export function buildRoleDistribution(members) {
  return TEAM_MEMBER_ROLES.map((role) => ({
    key: role,
    label: TEAM_MEMBER_ROLE_LABELS[role],
    value: members.filter((member) => member.team_role === role).length,
    color: ROLE_COLORS[role],
  })).filter((entry) => entry.value > 0);
}

export function buildManagerWorkload(posts, projects, members) {
  const managerByProject = new Map(
    projects.map((project) => [project.id, project.manager_id]),
  );
  const nameById = new Map(members.map((member) => [member.id, member.member_name]));
  const projectCountByManager = new Map();

  for (const project of projects) {
    projectCountByManager.set(
      project.manager_id,
      (projectCountByManager.get(project.manager_id) ?? 0) + 1,
    );
  }

  const rows = new Map();

  for (const post of posts) {
    const managerId = managerByProject.get(post.project_id);
    if (!managerId) {
      continue;
    }

    const row = rows.get(managerId) ?? {
      id: managerId,
      name: nameById.get(managerId) ?? "Unknown manager",
      meta: `${projectCountByManager.get(managerId) ?? 0} projects`,
      total: 0,
      posted: 0,
      scheduled: 0,
      notPosted: 0,
    };

    row.total += 1;
    if (post.status === "posted") row.posted += 1;
    else if (post.status === "scheduled") row.scheduled += 1;
    else row.notPosted += 1;

    rows.set(managerId, row);
  }

  return [...rows.values()].sort(
    (a, b) => b.total - a.total || a.name.localeCompare(b.name),
  );
}

export function buildManagerWorkloadChart(workload, limit = 8) {
  return workload
    .slice(0, limit)
    .map((row) => ({ label: row.name, value: row.total }));
}
