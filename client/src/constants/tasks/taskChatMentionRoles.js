export const TASK_CHAT_MENTION_ROLES = [
  "raiser",
  "assignee",
  "manager",
  "follower",
  "admin",
  "client",
];

const TASK_CHAT_MENTION_ROLE_LABELS =
  {
    raiser: "Raiser",
    assignee: "Assignee",
    manager: "Manager",
    follower: "Follower",
    admin: "Admin",
    client: "Client",
  };

/** Client portal: the logged-in brand sees "Myself", not "Client". */
export function taskChatMentionRoleLabel(role, options = {}) {
  if (role === "client" && options.isClientPortal) return "Myself";
  return TASK_CHAT_MENTION_ROLE_LABELS[role];
}
