import { Pencil } from "lucide-react";

import { ProjectGrowthNavButtons } from "@/components/projects/ProjectGrowthNavButtons";
import { ShareLinkButton } from "@/components/share/ShareLinkButton";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";
import { useGrowthAccountsByClientId } from "@/hooks/growth/shared/useGrowthAccountsByClientId";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { copyProjectShareLink } from "@/services/share/shareLinkService";
import { buildProjectCampaignAnalyticsPath, buildProjectContentPerformancePath } from "@/utils/projects/projectGrowthPaths";
import { canGenerateShareLink } from "@/utils/share/shareAccess";

// The buttons on the profile card of a social media project: Growth links, share and edit
export function ProjectDetailActions({ project, onEdit }) {
  const { teamRole, teamMemberId } = useAuth();
  const { canFullyEditProject, canEditProjectSocials } = usePermissions();
  const { organic, ads, hasOrganic, hasAds } = useGrowthAccountsByClientId(project.client_id);

  return (
    <>
      <ProjectGrowthNavButtons
        contentPerformanceHref={hasOrganic ? buildProjectContentPerformancePath("team", organic[0].id) : undefined}
        campaignAnalyticsHref={hasAds ? buildProjectCampaignAnalyticsPath("team", ads[0].id) : undefined}
      />
      <ShareLinkButton
        canShare={canGenerateShareLink(teamRole, teamMemberId, project.manager_id)}
        onCopy={() => copyProjectShareLink(project.id)}
      />
      {canEditProjectSocials ? (
        <Button type="button" size="sm" variant="outline" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          {canFullyEditProject ? "Edit project" : "Edit social links"}
        </Button>
      ) : null}
    </>
  );
}
