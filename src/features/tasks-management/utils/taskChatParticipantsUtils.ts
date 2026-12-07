import {
  TASK_CHAT_MENTION_ROLES,
  type TaskChatMentionRole,
} from "@/features/tasks-management/constants/taskChatMentionRoles";
import type {
  BuildTaskChatParticipantsOptions,
  TaskChatParticipant,
} from "@/features/tasks-management/types/taskChat";
import type { Task, TaskMemberRef } from "@/features/tasks-management/types/types";

function sortRoles(roles: TaskChatMentionRole[]): TaskChatMentionRole[] {
  return TASK_CHAT_MENTION_ROLES.filter((role) => roles.includes(role));
}

/**
 * People who can be @mentioned in task chat:
 * raiser, assignees, dependencies, project manager, task client, and admins.
 */
export function buildTaskChatParticipants(
  task: Task,
  options: BuildTaskChatParticipantsOptions = {},
): TaskChatParticipant[] {
  const { admins = [], excludeMemberId } = options;
  const byId = new Map<string, TaskChatParticipant>();

  const add = (
    member: TaskMemberRef | null | undefined,
    role: TaskChatMentionRole,
    kind: "team" | "client" = "team",
  ) => {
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
  for (const member of task.tagged_members) {
    add(member, "dependency");
  }
  if (task.dependency_client) {
    add(
      {
        id: task.dependency_client.id,
        member_name: task.dependency_client.client_name,
      },
      "dependency",
      "client",
    );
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
