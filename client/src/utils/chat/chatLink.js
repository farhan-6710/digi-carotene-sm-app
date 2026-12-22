import { buildClientProjectDetailPath } from "@/constants/routes/clientPortalRoutes";
import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalTaskRoutes";
import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { buildTaskDetailPath } from "@/constants/routes/tasksRoutes";

// The page of the task or project of a chat, in the portal of the person who reads it
export function getChatLink({ kind, about_id }, isClient) {
  if (kind === "task") return isClient ? buildClientTaskDetailPath(about_id) : buildTaskDetailPath(about_id);
  return isClient ? buildClientProjectDetailPath(about_id) : buildProjectDetailPath(about_id);
}
