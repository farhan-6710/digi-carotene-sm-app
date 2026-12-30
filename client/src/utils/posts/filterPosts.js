import { ALL_POST_STATUSES } from "@/constants/posts/postStatusFilter";

// Posts matching the status, project and client pickers (empty pickers match everything).
export function filterPostsByScope(posts, projects, scope) {
  const clientByProject = new Map(projects.map((project) => [project.id, project.client_id]));
  const status = scope.status ?? ALL_POST_STATUSES;
  return posts.filter((post) => {
    if (status !== ALL_POST_STATUSES && post.status !== status) return false;
    if (scope.projectIds.length > 0 && !scope.projectIds.includes(post.project_id)) return false;
    if (scope.clientIds.length === 0) return true;
    const clientId = clientByProject.get(post.project_id);
    return clientId ? scope.clientIds.includes(clientId) : false;
  });
}
