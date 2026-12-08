import { Pencil } from "lucide-react";

import { ShareLinkButton } from "@/features/share/components/ShareLinkButton";
import { ProjectGrowthNavButtons } from "@/features/sm-projects/components/ProjectGrowthNavButtons";
import type { ProjectDetailActionsProps } from "@/features/sm-projects/types/projectDetail";
import { copyProjectShareLink } from "@/services/share/shareLinkService";
import { Button } from "@/shared/ui/button";

/** Project actions in the profile card header: Growth links, share, edit. */
export function ProjectDetailActions({
  projectId,
  canEditProject,
  editProjectLabel,
  canShare,
  contentPerformanceHref,
  campaignAnalyticsHref,
  onEditProject,
}: ProjectDetailActionsProps) {
  return (
    <>
      <ProjectGrowthNavButtons contentPerformanceHref={contentPerformanceHref} campaignAnalyticsHref={campaignAnalyticsHref} />
      <ShareLinkButton canShare={canShare} onCopy={() => copyProjectShareLink(projectId)} />
      {canEditProject ? (
        <Button type="button" size="sm" variant="outline" onClick={onEditProject}>
          <Pencil aria-hidden="true" />
          {editProjectLabel}
        </Button>
      ) : null}
    </>
  );
}
