import {
  TASK_CHAT_MENTION_ROLES,
} from "@/features/tasks-management/constants/taskChatMentionRoles";

function sortRoles(roles) {
  return TASK_CHAT_MENTION_ROLES.filter((role) => roles.includes(role));
}

/**
 * People who can be @mentioned in task chat:
 * raiser, assignees, dependencies, project manager, task client, and admins.
 */
export function buildTaskChatParticipants(task, options = {}) {
  const { admins = [], excludeMemberId } = options;
  const byId = new Map();

  const add = (member, role, kind = "team") => {
    if (!member?.id) return;
    if (excludeMemberId && member.id === excludeMemberId) return;

    const existing = byId.get(member.id);
    if (existing) {
      if (!existing.roles.includes(role)) {
        existing.roles = sortRoles([...existing.roles, role]);
      }
      return;
    }

    byId.set(member.id, {
      id: member.id,
      member_name: member.member_name,
      roles: [role],
      kind,
    });
  };

  add(task.created_by, "raiser");
  add(task.assigned_to, "assignee");
  for (const assignee of task.assignees) {
    if (assignee.team_member) add(assignee.team_member, "assignee");
    if (assignee.client) {
      add(
        { id: assignee.client.id, member_name: assignee.client.client_name },
        "assignee",
        "client",
      );
      add(
        { id: assignee.client.id, member_name: assignee.client.client_name },
        "client",
        "client",
      );
    }
  }
  for (const member of task.followers) {
    add(member, "follower");
  }
  add(task.projects?.manager ?? null, "manager");

  if (task.client && !task.assignees.some((row) => row.client_id === task.client_id)) {
    add(
      { id: task.client.id, member_name: task.client.client_name },
      "client",
      "client",
    );
  }

  for (const admin of admins) {
    add(admin, "admin");
  }

  return [...byId.values()].sort((a, b) =>
    a.member_name.localeCompare(b.member_name),
  );
}
