import { PostDialog } from "@/components/posts/PostDialog";
import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { buildAddPostsPath, buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { usePostDialog } from "@/hooks/posts/usePostDialog";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";

// The posts of a social media project, with adding, editing and deleting. reload: fetches the project page again
export function ProjectPostsSection({ project, posts, reload, setError }) {
  const { can } = usePermissions();
  const postDialog = usePostDialog({ slots: [], reload, setError });
  const canCreate = can("posts.create");
  const canUpdate = can("posts.update");

  const addPostPath = buildAddPostsPath({
    date: new Date(),
    projectId: project.id,
    projectName: getProjectDisplayLabel(project),
    returnToProject: true,
  });

  return (
    <>
      <ProjectPostsTable
        posts={posts}
        isLoading={false}
        canDelete={can("posts.delete")}
        addPostHref={canCreate ? addPostPath : undefined}
        reload={reload}
        getPostPath={buildPostDetailPath}
        onEditPost={canUpdate ? postDialog.openEditDialogFromPost : undefined}
      />
      {canUpdate ? <PostDialog {...postDialog.dialog} /> : null}
    </>
  );
}
