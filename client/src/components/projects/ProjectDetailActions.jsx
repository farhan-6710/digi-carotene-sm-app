import { Pencil } from "lucide-react";

import { ShareLinkButton } from "@/components/share/ShareLinkButton";
import { ProjectGrowthNavButtons } from "@/components/projects/ProjectGrowthNavButtons";
import { copyProjectShareLink } from "@/services/share/shareLinkService";
import { Button } from "@/components/ui/button";

/** Project actions in the profile card header: Growth links, share, edit. */
export function ProjectDetailActions({
  projectId,
  canEditProject,
  editProjectLabel,
  canShare,
  contentPerformanceHref,
  campaignAnalyticsHref,
  onEditProject,
}) {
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
