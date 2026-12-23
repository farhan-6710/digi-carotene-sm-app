import { BarChart3, Megaphone } from "lucide-react";

import { AddProjectPostButton } from "@/components/projects/AddProjectPostButton";
import { ProjectActions } from "@/components/projects/ProjectActions";
import { useGrowthAccountsByClientId } from "@/hooks/growth/shared/useGrowthAccountsByClientId";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { buildProjectCampaignAnalyticsPath, buildProjectContentPerformancePath } from "@/utils/projects/projectGrowthPaths";

// The buttons at the top of the page of a social media project: add a post, edit, share, and the results of its client.
// On a phone they are only icons, and "Add post" stands above the posts (ProjectPostsSection)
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

  return (
    <>
      <AddProjectPostButton project={project} className="max-sm:hidden" />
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
