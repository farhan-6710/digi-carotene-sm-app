import { CHAT_CONFIG } from "@/features/chat/constants/chatConfig";

/** Admin, linked client, manager, or assigned project team member. */
export function canUseProjectChat({
  project,
  teamMemberId,
  clientId,
  teamRole,
}) {
  if (!CHAT_CONFIG.rules.projectChatKinds.includes("sm")) return false;

  if (clientId && project.client_id === clientId) {
    return CHAT_CONFIG.rules.projectChatRoles.includes("client");
  }

  if (!teamMemberId) return false;

  if (teamRole === "admin") {
    return CHAT_CONFIG.rules.projectChatRoles.includes("admin");
  }

  if (project.manager_id === teamMemberId) {
    return CHAT_CONFIG.rules.projectChatRoles.includes("manager");
  }

  if (project.team_member_ids.includes(teamMemberId)) {
    return CHAT_CONFIG.rules.projectChatRoles.includes("team_member");
  }

  return false;
}

export function buildProjectChatParticipants(input) {
  const { project, teamMembers, excludeId } = input;
  const byId = new Map();

  const add = (id, name, kind) => {
    if (!id || !name) return;
    if (excludeId && id === excludeId) return;
    if (byId.has(id)) return;
    byId.set(id, { id, member_name: name, kind });
  };

  add(project.team_members?.id, project.team_members?.member_name, "team");
  for (const member of teamMembers) {
    add(member.id, member.member_name, "team");
  }
  add(project.clients?.id, project.clients?.client_name, "client");

  return [...byId.values()].sort((a, b) =>
    a.member_name.localeCompare(b.member_name),
  );
}
