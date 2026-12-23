import { buildClientProjectDetailPath } from "@/constants/routes/clientPortalRoutes";
import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalTaskRoutes";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { buildTaskDetailPath } from "@/constants/routes/tasksRoutes";

const CHAT_HASH = "#chat-";

// The page of the task or project of a chat, in the portal of the person who reads it. It opens at this message
export function getChatLink({ kind, about_id, message_id }, isClient) {
  const buildTaskPath = isClient ? buildClientTaskDetailPath : buildTaskDetailPath;
  const buildProjectPath = isClient ? buildClientProjectDetailPath : buildProjectDetailPath;
  const path = kind === "task" ? buildTaskPath(about_id) : buildProjectPath(about_id);
  return `${path}${CHAT_HASH}${message_id}`;
}

// The id of the message in the address, or null when there is none or it is not an id
export function getLinkedMessageId(hash) {
  const messageId = hash.startsWith(CHAT_HASH) ? hash.slice(CHAT_HASH.length) : "";
  return /^[\w-]+$/.test(messageId) ? messageId : null;
}
