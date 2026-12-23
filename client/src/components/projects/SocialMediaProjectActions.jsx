import { BarChart3, Megaphone, Plus } from "lucide-react";
import { Link } from "react-router";

import { ProjectActions } from "@/components/projects/ProjectActions";
import { Button } from "@/components/ui/button";
import { buildAddPostsPath } from "@/constants/routes/postsRoutes";
import { useGrowthAccountsByClientId } from "@/hooks/growth/shared/useGrowthAccountsByClientId";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";
import { buildProjectCampaignAnalyticsPath, buildProjectContentPerformancePath } from "@/utils/projects/projectGrowthPaths";

// The buttons at the top of the page of a social media project: add a post, edit, share, and the results of its client
export function SocialMediaProjectActions({ project, shareButton, onEdit, onDelete }) {
  const { can, canFullyEditProject, canEditProjectSocials } = usePermissions();
  const { organic, ads, hasOrganic, hasAds } = useGrowthAccountsByClientId(project.client_id);

  const links = [
    hasOrganic && {
      label: "Results on social media",
      to: buildProjectContentPerformancePath("team", organic[0].id),
      Icon: BarChart3,
    },
    hasAds && { label: "Results of ads", to: buildProjectCampaignAnalyticsPath("team", ads[0].id), Icon: Megaphone },
  ].filter(Boolean);

  const addPostPath = buildAddPostsPath({
    date: new Date(),
    projectId: project.id,
    projectName: getProjectDisplayLabel(project),
    returnToProject: true,
  });

  return (
    <>
      {can("posts.create") ? (
        <Button variant="accent" asChild>
          <Link to={addPostPath}>
            <Plus aria-hidden="true" />
            Add post
          </Link>
        </Button>
      ) : null}
      <ProjectActions
        editLabel={canFullyEditProject ? "Edit" : "Edit social links"}
        onEdit={canEditProjectSocials ? onEdit : undefined}
        shareButton={shareButton}
        links={links}
        onDelete={can("projects.delete") ? onDelete : undefined}
      />
    </>
  );
}
