import { Plus } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { buildAddPostsPath } from "@/constants/routes/postsRoutes";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";

// "Add post" of a social media project. It stands at the top of the page, on a phone above the list of posts
export function AddProjectPostButton({ project, size, className }) {
  if (!usePermissions().can("posts.create")) return null;

  const addPostPath = buildAddPostsPath({
    date: new Date(),
    projectId: project.id,
    projectName: getProjectDisplayLabel(project),
    returnToProject: true,
  });

  return (
    <Button variant="accent" size={size} className={className} asChild>
      <Link to={addPostPath}>
        <Plus aria-hidden="true" />
        <span>
          Add<span className="max-sm:sr-only"> post</span>
        </span>
      </Link>
    </Button>
  );
}
