import { POST_STATUS_SELECT_ALL, type PostStatusSelectId } from "@/features/posts-management/constants/postStatusSelect";
import type { Post } from "@/features/posts-management/types/types";

/** Posts matching the status, project and client pickers (empty pickers match everything). */
export function filterPostsByScope(
  posts: Post[],
  projects: Array<{ id: string; client_id: string }>,
  scope: { clientIds: string[]; projectIds: string[]; status?: PostStatusSelectId },
): Post[] {
  const clientByProject = new Map(projects.map((project) => [project.id, project.client_id]));
  const status = scope.status ?? POST_STATUS_SELECT_ALL;
  return posts.filter((post) => {
    if (status !== POST_STATUS_SELECT_ALL && post.status !== status) return false;
    if (scope.projectIds.length > 0 && !scope.projectIds.includes(post.project_id)) return false;
    if (scope.clientIds.length === 0) return true;
    const clientId = clientByProject.get(post.project_id);
    return clientId ? scope.clientIds.includes(clientId) : false;
  });
}
