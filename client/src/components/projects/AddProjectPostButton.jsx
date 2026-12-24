import { Plus } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { buildAddPostsPath } from "@/constants/routes/postsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";

// "Add post" of a social media project, the main button of its page
export function AddProjectPostButton({ project }) {
  if (!usePermissions().can("posts.create")) return null;

  const addPostPath = buildAddPostsPath({
    date: new Date(),
    projectId: project.id,
    projectName: getProjectDisplayLabel(project),
    returnToProject: true,
  });

  return (
    <Button variant="accent" asChild>
      <Link to={addPostPath}>
        <Plus aria-hidden="true" />
        Add post
      </Link>
    </Button>
  );
}
