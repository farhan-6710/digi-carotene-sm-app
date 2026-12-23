import { useState } from "react";

import { PostFormDialog } from "@/components/posts/PostFormDialog";
import { ProjectPostsTable } from "@/components/projects/ProjectPostsTable";
import { buildAddPostsPath, buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";

// The posts of a social media project, with adding, editing and deleting
export function ProjectPostsSection({ project, posts }) {
  const { can } = usePermissions();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const addPostPath = buildAddPostsPath({
    date: new Date(),
    projectId: project.id,
    projectName: getProjectDisplayLabel(project),
    returnToProject: true,
  });

  const openForm = (post) => {
    setEditingPost(post);
    setIsFormOpen(true);
  };

  return (
    <>
      <ProjectPostsTable
        posts={posts}
        canDelete={can("posts.delete")}
        addPostHref={can("posts.create") ? addPostPath : undefined}
        getPostPath={buildPostDetailPath}
        onEditPost={can("posts.update") ? openForm : undefined}
      />
      {editingPost ? <PostFormDialog post={editingPost} open={isFormOpen} onOpenChange={setIsFormOpen} /> : null}
    </>
  );
}
