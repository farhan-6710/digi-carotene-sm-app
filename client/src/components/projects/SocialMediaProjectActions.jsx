import { BarChart3, Megaphone } from "lucide-react";

import { ProjectActions } from "@/components/projects/ProjectActions";
import { ShareLinkButton } from "@/components/share/ShareLinkButton";
import { buildSharedProjectPath } from "@/constants/routes/shareRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { useGrowthAccountsByClientId } from "@/hooks/growth/shared/useGrowthAccountsByClientId";
import { usePermission } from "@/hooks/shared/usePermission";
import { createProjectShareLink } from "@/services/share/shareService";
import { buildProjectAdsPath, buildProjectSocialMediaPath } from "@/utils/projects/projectGrowthPaths";
import { canGenerateShareLink } from "@/utils/share/shareAccess";

// The quiet buttons at the top of the page of a social media project: edit, share, and the results of its client.
// On a phone they are only icons
export function SocialMediaProjectActions({ project, onEdit, onDelete }) {
  const { teamMemberId } = useAuth();
  const { can, isAdmin } = usePermission();
  const canUpdate = can("projects.update", project);
  const { organic, ads, hasOrganic, hasAds } = useGrowthAccountsByClientId(can("results.read") ? project.client_id : null);

  const links = [
    hasOrganic && {
      label: "Results on social media",
      to: buildProjectSocialMediaPath("team", organic[0].id),
      Icon: BarChart3,
    },
    hasAds && { label: "Results of ads", to: buildProjectAdsPath("team", ads[0].id), Icon: Megaphone },
  ].filter(Boolean);

  return (
    <ProjectActions
      editLabel={canUpdate ? "Edit" : "Edit social links"}
      onEdit={canUpdate || can("projects.socials") ? onEdit : undefined}
      shareButton={
        <ShareLinkButton
          canShare={canGenerateShareLink(isAdmin, teamMemberId, project.manager_id)}
          createShareLink={() => createProjectShareLink(project.id)}
          buildPath={buildSharedProjectPath}
        />
      }
      links={links}
      onDelete={can("projects.delete", project) ? onDelete : undefined}
    />
  );
}
