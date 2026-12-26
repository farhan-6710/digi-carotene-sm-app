import { Plus } from "lucide-react";
import { Link } from "react-router";

import { PermissionButton } from "@/components/shared/PermissionButton";
import { buildAddPostsPath } from "@/constants/routes/postsRoutes";
import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";

// "Add post" of a social media project, the main button of its page
export function AddProjectPostButton({ project }) {
  const addPostPath = buildAddPostsPath({
    date: new Date(),
    projectId: project.id,
    projectName: getProjectDisplayLabel(project),
    returnToProject: true,
  });

  return (
    <PermissionButton permission="posts.create" variant="accent" asChild>
      <Link to={addPostPath}>
        <Plus aria-hidden="true" />
        Add post
      </Link>
    </PermissionButton>
  );
}
