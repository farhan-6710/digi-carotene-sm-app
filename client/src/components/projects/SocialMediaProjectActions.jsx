import { BarChart3, Megaphone } from "lucide-react";

import { AddProjectPostButton } from "@/components/projects/AddProjectPostButton";
import { ProjectActions } from "@/components/projects/ProjectActions";
import { ShareLinkButton } from "@/components/share/ShareLinkButton";
import { buildSharedProjectPath } from "@/constants/routes/shareRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { useGrowthAccountsByClientId } from "@/hooks/growth/shared/useGrowthAccountsByClientId";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { createProjectShareLink } from "@/services/share/shareService";
import { buildProjectAdsPath, buildProjectSocialMediaPath } from "@/utils/projects/projectGrowthPaths";
import { canGenerateShareLink } from "@/utils/share/shareAccess";

// The buttons at the top of the page of a social media project: add a post, edit, share, and the results of its client.
// On a phone they are only icons, and "Add post" stands above the posts (ProjectPostsSection)
export function SocialMediaProjectActions({ project, onEdit, onDelete }) {
  const { teamRole, teamMemberId } = useAuth();
  const { can, canFullyEditProject, canEditProjectSocials } = usePermissions();
  const { organic, ads, hasOrganic, hasAds } = useGrowthAccountsByClientId(project.client_id);

  const links = [
    hasOrganic && {
      label: "Results on social media",
      to: buildProjectSocialMediaPath("team", organic[0].id),
      Icon: BarChart3,
    },
    hasAds && { label: "Results of ads", to: buildProjectAdsPath("team", ads[0].id), Icon: Megaphone },
  ].filter(Boolean);

  return (
    <>
      <AddProjectPostButton project={project} className="max-sm:hidden" />
      <ProjectActions
        editLabel={canFullyEditProject ? "Edit" : "Edit social links"}
        onEdit={canEditProjectSocials ? onEdit : undefined}
        shareButton={
          <ShareLinkButton
            canShare={canGenerateShareLink(teamRole, teamMemberId, project.manager_id)}
            createShareLink={() => createProjectShareLink(project.id)}
            buildPath={buildSharedProjectPath}
          />
        }
        links={links}
        onDelete={can("projects.delete") ? onDelete : undefined}
      />
    </>
  );
}
