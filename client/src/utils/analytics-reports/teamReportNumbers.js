import { getRoleName } from "@/utils/team/teamMemberDisplayUtils";

// How many members have each role, the most common first. Members without a role count as "No role"
export function buildRoleDistribution(members) {
  const labels = [...new Set(members.map((member) => getRoleName(member.role)))];
  return labels
    .map((label) => ({ label, value: members.filter((member) => getRoleName(member.role) === label).length }))
    .toSorted((a, b) => b.value - a.value || a.label.localeCompare(b.label));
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
