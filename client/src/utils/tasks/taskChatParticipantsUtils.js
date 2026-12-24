import {
  TASK_CHAT_MENTION_ROLES,
} from "@/constants/tasks/taskChatMentionRoles";

function sortRoles(roles) {
  return TASK_CHAT_MENTION_ROLES.filter((role) => roles.includes(role));
}

// People who can be @mentioned in task chat: raiser, assignees, followers, project manager and admins
export function buildTaskChatParticipants(task, options = {}) {
  const { admins = [], excludeMemberId } = options;
  const byId = new Map();

  const add = (member, role) => {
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
      kind: "team",
    });
  };

  add(task.created_by, "raiser");
  add(task.assigned_to, "assignee");
  for (const assignee of task.assignees) {
    add(assignee.team_member, "assignee");
  }
  for (const member of task.followers) {
    add(member, "follower");
  }
  add(task.projects?.manager ?? null, "manager");

  for (const admin of admins) {
    add(admin, "admin");
  }

  return [...byId.values()].sort((a, b) =>
    a.member_name.localeCompare(b.member_name),
  );
}
